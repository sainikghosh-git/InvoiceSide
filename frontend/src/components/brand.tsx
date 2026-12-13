import Image from 'next/image';
export function Brand() {
  return (
    <span className="brand">
      <Image src="/brand/logo.png" width={2172} height={724} alt="InvoiceSide" unoptimized loading="eager" />
    </span>
  );
}
