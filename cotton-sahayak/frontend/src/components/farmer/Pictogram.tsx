import {
  Baby,
  Bug,
  Calendar,
  CalendarDays,
  CalendarRange,
  Camera,
  Check,
  CigaretteOff,
  Cloud,
  CloudRain,
  Droplets,
  Eye,
  Footprints,
  Hand,
  Leaf,
  PhoneCall,
  Search,
  Shield,
  Shirt,
  SkipForward,
  Sparkles,
  Sprout,
  Sun,
  Trash2,
  Waves,
  Wind,
  X,
} from 'lucide-react'

interface PictogramProps {
  name: string
  className?: string
}

export function Pictogram({ name, className = 'w-14 h-14' }: PictogramProps) {
  switch (name) {
    // Yes / No
    case 'yes':
      return <Check className={`${className} stroke-[3.5]`} />
    case 'no':
      return <X className={`${className} stroke-[3.5]`} />
    // Symptoms
    case 'spots':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 54C16 48 10 34 12 18C26 10 46 12 52 24C56 38 44 50 32 54Z" fill="#4CAF50" stroke="#14532D" strokeWidth="4" />
          <circle cx="26" cy="28" r="5" fill="#5D2312" />
          <circle cx="40" cy="34" r="6" fill="#3E180B" />
          <circle cx="28" cy="42" r="4" fill="#6D2A1B" />
        </svg>
      )
    case 'curl':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M12 40C10 22 22 12 34 14C46 16 54 28 50 40C44 48 22 48 12 40Z" fill="#2E7D32" stroke="#14532D" strokeWidth="4" />
          <path d="M18 32C24 22 40 22 46 32" stroke="#A5D6A7" strokeWidth="4" strokeLinecap="round" />
          <path d="M32 46V20" stroke="#0D3B14" strokeWidth="4" strokeLinecap="round" />
        </svg>
      )
    case 'wilt':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 54V20" stroke="#8D6E22" strokeWidth="5" strokeLinecap="round" />
          <path d="M32 24C18 22 12 32 14 44C22 42 26 34 32 24Z" fill="#D4E157" stroke="#827717" strokeWidth="3.5" />
          <path d="M32 22C46 20 52 30 50 42C42 40 38 32 32 22Z" fill="#F0C419" stroke="#9E7A00" strokeWidth="3.5" />
        </svg>
      )
    case 'powder':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <path d="M32 54C16 48 10 34 12 18C26 10 46 12 52 24C56 38 44 50 32 54Z" fill="#4CAF50" stroke="#14532D" strokeWidth="4" />
          <circle cx="28" cy="28" r="7" fill="#FFFFFF" opacity="0.92" />
          <circle cx="39" cy="36" r="8" fill="#F1F5F9" opacity="0.92" />
          <circle cx="27" cy="41" r="5" fill="#FFFFFF" opacity="0.9" />
        </svg>
      )
    case 'rot':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <rect x="26" y="10" width="12" height="44" rx="5" fill="#2B1B12" stroke="#110B07" strokeWidth="3.5" />
          <path d="M18 36H46" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="32" cy="30" r="4" fill="#92400E" />
          <circle cx="32" cy="44" r="3" fill="#78350F" />
        </svg>
      )
    case 'insects':
      return <Bug className={`${className} stroke-[2.5]`} />
    // Onset
    case 'today':
      return <Calendar className={`${className} stroke-[2.4]`} />
    case 'few_days':
      return <CalendarDays className={`${className} stroke-[2.4]`} />
    case 'week_plus':
      return <CalendarRange className={`${className} stroke-[2.4]`} />
    // Spread
    case 'few':
      return (
        <div className="grid grid-cols-3 gap-1.5">
          {[1, 0, 0, 0, 0, 0, 0, 0, 0].map((on, i) => (
            <span key={i} className={`w-4 h-4 rounded-sm ${on ? 'bg-[#B45309]' : 'bg-[#22C55E]'}`} />
          ))}
        </div>
      )
    case 'some':
      return (
        <div className="grid grid-cols-3 gap-1.5">
          {[1, 1, 0, 1, 0, 0, 0, 0, 0].map((on, i) => (
            <span key={i} className={`w-4 h-4 rounded-sm ${on ? 'bg-[#D97706]' : 'bg-[#22C55E]'}`} />
          ))}
        </div>
      )
    case 'many':
      return (
        <div className="grid grid-cols-3 gap-1.5">
          {[1, 1, 1, 1, 1, 0, 1, 1, 0].map((on, i) => (
            <span key={i} className={`w-4 h-4 rounded-sm ${on ? 'bg-[#B91C1C]' : 'bg-[#22C55E]'}`} />
          ))}
        </div>
      )
    // Weather
    case 'rain':
      return <CloudRain className={`${className} stroke-[2.5]`} />
    case 'humid':
      return <Droplets className={`${className} stroke-[2.5]`} />
    case 'sun':
      return <Sun className={`${className} stroke-[2.5]`} />
    case 'cloud':
      return <Cloud className={`${className} stroke-[2.5]`} />
    // Photo / skip
    case 'camera':
      return <Camera className={`${className} stroke-[2.5]`} />
    case 'skip':
      return <SkipForward className={`${className} stroke-[2.5]`} />
    // Action step icons
    case 'drain':
      return <Waves className={`${className} stroke-[2.5]`} />
    case 'remove':
      return <Trash2 className={`${className} stroke-[2.5]`} />
    case 'inspect':
      return <Search className={`${className} stroke-[2.5]`} />
    case 'seed':
      return <Sprout className={`${className} stroke-[2.5]`} />
    case 'soil':
    case 'soil_air':
      return <Wind className={`${className} stroke-[2.5]`} />
    case 'weed':
      return <Leaf className={`${className} stroke-[2.5]`} />
    case 'no_wet_walk':
      return <Footprints className={`${className} stroke-[2.5]`} />
    case 'stop_water':
      return <Droplets className={`${className} stroke-[2.5]`} />
    case 'air':
      return <Wind className={`${className} stroke-[2.5]`} />
    case 'nutrition':
      return <Sparkles className={`${className} stroke-[2.5]`} />
    case 'trap':
      return <Eye className={`${className} stroke-[2.5]`} />
    case 'beneficial':
      return <Shield className={`${className} stroke-[2.5]`} />
    case 'expert':
      return <PhoneCall className={`${className} stroke-[2.5]`} />
    // Safety pictograms
    case 'mask':
      return (
        <svg viewBox="0 0 64 64" className={className} fill="none">
          <circle cx="32" cy="30" r="22" fill="#FDE68A" stroke="#0E1A12" strokeWidth="4" />
          <circle cx="24" cy="24" r="3" fill="#0E1A12" />
          <circle cx="40" cy="24" r="3" fill="#0E1A12" />
          <rect x="16" y="30" width="32" height="16" rx="5" fill="#E0F2FE" stroke="#0369A1" strokeWidth="3.5" />
          <path d="M10 32L16 34M54 32L48 34M12 42L16 41M52 42L48 41" stroke="#0369A1" strokeWidth="3" />
        </svg>
      )
    case 'shirt':
      return <Shirt className={`${className} stroke-[2.5]`} />
    case 'wind':
      return <Wind className={`${className} stroke-[2.5]`} />
    case 'no_eat':
      return <CigaretteOff className={`${className} stroke-[2.5]`} />
    case 'wash':
      return <Hand className={`${className} stroke-[2.5]`} />
    case 'kids_safe':
      return <Baby className={`${className} stroke-[2.5]`} />
    default:
      return <Sprout className={`${className} stroke-[2.5]`} />
  }
}
