interface CompanyAvatarProps {
  name: string;
  logo: string;
  className?: string;
}

export function CompanyAvatar({ name, logo, className = "w-12 h-12" }: CompanyAvatarProps) {
  if (logo) {
    return (
      <img
        src={logo}
        alt={name}
        className={`${className} rounded-lg object-cover`}
      />
    );
  }

  const words = name.split(/\s+/).filter(Boolean);
  const initials = words.length >= 2
    ? (words[0][0] + words[1][0]).toUpperCase()
    : (name.slice(0, 2)).toUpperCase();

  const hue = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) % 360;

  return (
    <div
      className={`${className} rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0`}
      style={{ backgroundColor: `hsl(${hue}, 55%, 45%)` }}
    >
      {initials}
    </div>
  );
}
