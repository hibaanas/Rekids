import logo from '../../assets/logo.svg';

export default function BrandLogo({ className = 'h-12 w-auto' }) {
  return (
    <img
      src={logo}
      alt="Rekids — لكل مرحلة حكاية"
      className={className}
    />
  );
}