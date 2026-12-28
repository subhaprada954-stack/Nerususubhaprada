"""SQLite persistence layer for Cotton Sahayak calls, messages, and photo analyses."""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class Database:
    """Lightweight SQLite wrapper using safe parameterized queries."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.path))
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        return conn

    def init_schema(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS calls (
                    id TEXT PRIMARY KEY,
                    channel TEXT NOT NULL DEFAULT 'web_chat',
                    caller_number TEXT,
                    language TEXT,
                    stage TEXT NOT NULL DEFAULT 'ask_language',
                    status TEXT NOT NULL DEFAULT 'active',
                    slots_json TEXT NOT NULL DEFAULT '{}',
                    predicted_id TEXT,
                    predicted_name TEXT,
                    predicted_category TEXT,
                    confidence REAL,
                    confidence_label TEXT,
                    needs_escalation INTEGER NOT NULL DEFAULT 0,
                    escalation_reasons_json TEXT NOT NULL DEFAULT '[]',
                    diagnosis_json TEXT,
                    photo_link TEXT,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    call_id TEXT NOT NULL,
                    role TEXT NOT NULL,
                    content TEXT NOT NULL,
                    source TEXT NOT NULL DEFAULT 'text',
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS photos (
                    id TEXT PRIMARY KEY,
                    call_id TEXT NOT NULL,
                    filename TEXT NOT NULL,
                    content_type TEXT NOT NULL,
                    file_path TEXT NOT NULL,
                    analysis_json TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (call_id) REFERENCES calls(id) ON DELETE CASCADE
                );

                CREATE INDEX IF NOT EXISTS idx_messages_call_id ON messages(call_id);
                CREATE INDEX IF NOT EXISTS idx_photos_call_id ON photos(call_id);
                CREATE INDEX IF NOT EXISTS idx_calls_created_at ON calls(created_at DESC);
                """
            )

    @staticmethod
    def _row_to_call(row: sqlite3.Row | None) -> dict[str, Any] | None:
        if row is None:
            return None
        return {
            "id": row["id"],
            "channel": row["channel"],
            "caller_number": row["caller_number"],
            "language": row["language"],
            "stage": row["stage"],
            "status": row["status"],
            "slots": json.loads(row["slots_json"] or "{}"),
            "predicted_id": row["predicted_id"],
            "predicted_name": row["predicted_name"],
            "predicted_category": row["predicted_category"],
            "confidence": row["confidence"],
            "confidence_label": row["confidence_label"],
            "needs_escalation": bool(row["needs_escalation"]),
            "escalation_reasons": json.loads(row["escalation_reasons_json"] or "[]"),
            "diagnosis": json.loads(row["diagnosis_json"]) if row["diagnosis_json"] else None,
            "photo_link": row["photo_link"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }

    def create_call(
        self,
        call_id: str,
        *,
        channel: str = "web_chat",
        caller_number: str | None = None,
        photo_link: str | None = None,
        language: str | None = None,
        stage: str = "ask_language",
    ) -> dict[str, Any]:
        now = utc_now_iso()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO calls (
                    id, channel, caller_number, language, stage, status,
                    slots_json, photo_link, created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, 'active', '{}', ?, ?, ?)
                """,
                (call_id, channel, caller_number, language, stage, photo_link, now, now),
            )
        call = self.get_call(call_id)
        assert call is not None
        return call

    def get_call(self, call_id: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM calls WHERE id = ?", (call_id,)).fetchone()
        return self._row_to_call(row)

    def update_call(self, call_id: str, **fields: Any) -> dict[str, Any]:
        allowed = {
            "language",
            "stage",
            "status",
            "slots",
            "predicted_id",
            "predicted_name",
            "predicted_category",
            "confidence",
            "confidence_label",
            "needs_escalation",
            "escalation_reasons",
            "diagnosis",
            "photo_link",
        }
        updates: list[str] = []
        params: list[Any] = []
        for key, value in fields.items():
            if key not in allowed:
                continue
            if key == "slots":
                updates.append("slots_json = ?")
                params.append(json.dumps(value, ensure_ascii=False))
            elif key == "escalation_reasons":
                updates.append("escalation_reasons_json = ?")
                params.append(json.dumps(value, ensure_ascii=False))
            elif key == "diagnosis":
                updates.append("diagnosis_json = ?")
                params.append(json.dumps(value, ensure_ascii=False) if value is not None else None)
            elif key == "needs_escalation":
                updates.append("needs_escalation = ?")
                params.append(1 if value else 0)
            else:
                updates.append(f"{key} = ?")
                params.append(value)
        updates.append("updated_at = ?")
        params.append(utc_now_iso())
        params.append(call_id)
        with self._connect() as conn:
            conn.execute(f"UPDATE calls SET {', '.join(updates)} WHERE id = ?", params)
        call = self.get_call(call_id)
        assert call is not None
        return call

    def add_message(self, call_id: str, role: str, content: str, source: str = "text") -> dict[str, Any]:
        now = utc_now_iso()
        with self._connect() as conn:
            cur = conn.execute(
                "INSERT INTO messages (call_id, role, content, source, created_at) VALUES (?, ?, ?, ?, ?)",
                (call_id, role, content, source, now),
            )
            msg_id = cur.lastrowid
        return {
            "id": msg_id,
            "call_id": call_id,
            "role": role,
            "content": content,
            "source": source,
            "created_at": now,
        }

    def get_messages(self, call_id: str) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM messages WHERE call_id = ? ORDER BY id ASC",
                (call_id,),
            ).fetchall()
        return [
            {
                "id": r["id"],
                "call_id": r["call_id"],
                "role": r["role"],
                "content": r["content"],
                "source": r["source"],
                "created_at": r["created_at"],
            }
            for r in rows
        ]

    def add_photo(
        self,
        photo_id: str,
        call_id: str,
        filename: str,
        content_type: str,
        file_path: str,
        analysis: dict[str, Any],
    ) -> dict[str, Any]:
        now = utc_now_iso()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO photos (id, call_id, filename, content_type, file_path, analysis_json, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (photo_id, call_id, filename, content_type, file_path, json.dumps(analysis, ensure_ascii=False), now),
            )
        return {
            "id": photo_id,
            "call_id": call_id,
            "filename": filename,
            "content_type": content_type,
            "file_path": file_path,
            "analysis": analysis,
            "created_at": now,
        }

    def get_photos(self, call_id: str) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM photos WHERE call_id = ? ORDER BY created_at DESC",
                (call_id,),
            ).fetchall()
        return [
            {
                "id": r["id"],
                "call_id": r["call_id"],
                "filename": r["filename"],
                "content_type": r["content_type"],
                "file_path": r["file_path"],
                "analysis": json.loads(r["analysis_json"]),
                "created_at": r["created_at"],
            }
            for r in rows
        ]

    def get_photo(self, photo_id: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute("SELECT * FROM photos WHERE id = ?", (photo_id,)).fetchone()
        if row is None:
            return None
        return {
            "id": row["id"],
            "call_id": row["call_id"],
            "filename": row["filename"],
            "content_type": row["content_type"],
            "file_path": row["file_path"],
            "analysis": json.loads(row["analysis_json"]),
            "created_at": row["created_at"],
        }

    def list_calls(
        self,
        *,
        language: str | None = None,
        escalated: bool | None = None,
        status: str | None = None,
        limit: int = 100,
    ) -> list[dict[str, Any]]:
        clauses: list[str] = []
        params: list[Any] = []
        if language:
            clauses.append("language = ?")
            params.append(language)
        if escalated is not None:
            clauses.append("needs_escalation = ?")
            params.append(1 if escalated else 0)
        if status:
            clauses.append("status = ?")
            params.append(status)
        where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        params.append(max(1, min(limit, 500)))
        with self._connect() as conn:
            rows = conn.execute(
                f"SELECT * FROM calls {where} ORDER BY created_at DESC LIMIT ?",
                params,
            ).fetchall()
            result: list[dict[str, Any]] = []
            for r in rows:
                item = self._row_to_call(r)
                assert item is not None
                msg_count = conn.execute(
                    "SELECT COUNT(*) FROM messages WHERE call_id = ?", (item["id"],)
                ).fetchone()[0]
                photo_count = conn.execute(
                    "SELECT COUNT(*) FROM photos WHERE call_id = ?", (item["id"],)
                ).fetchone()[0]
                item["message_count"] = msg_count
                item["photo_count"] = photo_count
                result.append(item)
        return result

    def get_dashboard_stats(self) -> dict[str, Any]:
        with self._connect() as conn:
            total = conn.execute("SELECT COUNT(*) FROM calls").fetchone()[0]
            escalated = conn.execute("SELECT COUNT(*) FROM calls WHERE needs_escalation = 1").fetchone()[0]
            completed = conn.execute("SELECT COUNT(*) FROM calls WHERE status = 'completed'").fetchone()[0]
            photos = conn.execute("SELECT COUNT(*) FROM photos").fetchone()[0]
            by_lang = {
                r["language"] or "unspecified": r["cnt"]
                for r in conn.execute(
                    "SELECT language, COUNT(*) AS cnt FROM calls GROUP BY language"
                ).fetchall()
            }
            top_conditions = [
                {
                    "id": r["predicted_id"],
                    "name": r["predicted_name"],
                    "category": r["predicted_category"],
                    "count": r["cnt"],
                }
                for r in conn.execute(
                    """
                    SELECT predicted_id, predicted_name, predicted_category, COUNT(*) AS cnt
                    FROM calls
                    WHERE predicted_id IS NOT NULL
                    GROUP BY predicted_id, predicted_name, predicted_category
                    ORDER BY cnt DESC
                    LIMIT 6
                    """
                ).fetchall()
            ]
        return {
            "total_calls": total,
            "completed_calls": completed,
            "escalated_calls": escalated,
            "total_photos": photos,
            "calls_by_language": by_lang,
            "top_conditions": top_conditions,
        }
