export interface Currency {
  code: string;
  name: string;
  symbol: string;
  minorUnits: number;
  symbolPosition: 'before' | 'after';
  thousandsSeparator: string;
  decimalSeparator: string;
}

// SIX ISO 4217 List One, published 2026-09-17. Entries without a minor-unit exponent are excluded.
const definitions = [
  ["AED", "UAE Dirham", 2, "AED"],
  ["AFN", "Afghani", 2, "AFN"],
  ["ALL", "Lek", 2, "ALL"],
  ["AMD", "Armenian Dram", 2, "AMD"],
  ["AOA", "Kwanza", 2, "AOA"],
  ["ARS", "Argentine Peso", 2, "ARS"],
  ["AUD", "Australian Dollar", 2, "A$"],
  ["AWG", "Aruban Florin", 2, "AWG"],
  ["AZN", "Azerbaijan Manat", 2, "AZN"],
  ["BAM", "Convertible Mark", 2, "BAM"],
  ["BBD", "Barbados Dollar", 2, "BBD"],
  ["BDT", "Taka", 2, "BDT"],
  ["BHD", "Bahraini Dinar", 3, "BHD"],
  ["BIF", "Burundi Franc", 0, "BIF"],
  ["BMD", "Bermudian Dollar", 2, "BMD"],
  ["BND", "Brunei Dollar", 2, "BND"],
  ["BOB", "Boliviano", 2, "BOB"],
  ["BOV", "Mvdol", 2, "BOV"],
  ["BRL", "Brazilian Real", 2, "R$"],
  ["BSD", "Bahamian Dollar", 2, "BSD"],
  ["BTN", "Ngultrum", 2, "BTN"],
  ["BWP", "Pula", 2, "BWP"],
  ["BYN", "Belarusian Ruble", 2, "BYN"],
  ["BZD", "Belize Dollar", 2, "BZD"],
  ["CAD", "Canadian Dollar", 2, "CA$"],
  ["CDF", "Congolese Franc", 2, "CDF"],
  ["CHE", "WIR Euro", 2, "CHE"],
  ["CHF", "Swiss Franc", 2, "CHF"],
  ["CHW", "WIR Franc", 2, "CHW"],
  ["CLF", "Unidad de Fomento", 4, "CLF"],
  ["CLP", "Chilean Peso", 0, "CLP"],
  ["CNY", "Yuan Renminbi", 2, "¥"],
  ["COP", "Colombian Peso", 2, "COP"],
  ["COU", "Unidad de Valor Real", 2, "COU"],
  ["CRC", "Costa Rican Colon", 2, "CRC"],
  ["CUP", "Cuban Peso", 2, "CUP"],
  ["CVE", "Cabo Verde Escudo", 2, "CVE"],
  ["CZK", "Czech Koruna", 2, "Kč"],
  ["DJF", "Djibouti Franc", 0, "DJF"],
  ["DKK", "Danish Krone", 2, "kr"],
  ["DOP", "Dominican Peso", 2, "DOP"],
  ["DZD", "Algerian Dinar", 2, "DZD"],
  ["EGP", "Egyptian Pound", 2, "EGP"],
  ["ERN", "Nakfa", 2, "ERN"],
  ["ETB", "Ethiopian Birr", 2, "ETB"],
  ["EUR", "Euro", 2, "€"],
  ["FJD", "Fiji Dollar", 2, "FJD"],
  ["FKP", "Falkland Islands Pound", 2, "FKP"],
  ["GBP", "Pound Sterling", 2, "£"],
  ["GEL", "Lari", 2, "GEL"],
  ["GHS", "Ghana Cedi", 2, "GHS"],
  ["GIP", "Gibraltar Pound", 2, "GIP"],
  ["GMD", "Dalasi", 2, "GMD"],
  ["GNF", "Guinean Franc", 0, "GNF"],
  ["GTQ", "Quetzal", 2, "GTQ"],
  ["GYD", "Guyana Dollar", 2, "GYD"],
  ["HKD", "Hong Kong Dollar", 2, "HK$"],
  ["HNL", "Lempira", 2, "HNL"],
  ["HTG", "Gourde", 2, "HTG"],
  ["HUF", "Forint", 2, "Ft"],
  ["IDR", "Rupiah", 2, "Rp"],
  ["ILS", "New Israeli Sheqel", 2, "₪"],
  ["INR", "Indian Rupee", 2, "₹"],
  ["IQD", "Iraqi Dinar", 3, "IQD"],
  ["IRR", "Iranian Rial", 2, "IRR"],
  ["ISK", "Iceland Krona", 0, "ISK"],
  ["JMD", "Jamaican Dollar", 2, "JMD"],
  ["JOD", "Jordanian Dinar", 3, "JOD"],
  ["JPY", "Yen", 0, "¥"],
  ["KES", "Kenyan Shilling", 2, "KES"],
  ["KGS", "Som", 2, "KGS"],
  ["KHR", "Riel", 2, "KHR"],
  ["KMF", "Comorian Franc ", 0, "KMF"],
  ["KPW", "North Korean Won", 2, "KPW"],
  ["KRW", "Won", 0, "₩"],
  ["KWD", "Kuwaiti Dinar", 3, "KWD"],
  ["KYD", "Cayman Islands Dollar", 2, "KYD"],
  ["KZT", "Tenge", 2, "KZT"],
  ["LAK", "Lao Kip", 2, "LAK"],
  ["LBP", "Lebanese Pound", 2, "LBP"],
  ["LKR", "Sri Lanka Rupee", 2, "LKR"],
  ["LRD", "Liberian Dollar", 2, "LRD"],
  ["LSL", "Loti", 2, "LSL"],
  ["LYD", "Libyan Dinar", 3, "LYD"],
  ["MAD", "Moroccan Dirham", 2, "MAD"],
  ["MDL", "Moldovan Leu", 2, "MDL"],
  ["MGA", "Malagasy Ariary", 2, "MGA"],
  ["MKD", "Denar", 2, "MKD"],
  ["MMK", "Kyat", 2, "MMK"],
  ["MNT", "Tugrik", 2, "MNT"],
  ["MOP", "Pataca", 2, "MOP"],
  ["MRU", "Ouguiya", 2, "MRU"],
  ["MUR", "Mauritius Rupee", 2, "MUR"],
  ["MVR", "Rufiyaa", 2, "MVR"],
  ["MWK", "Malawi Kwacha", 2, "MWK"],
  ["MXN", "Mexican Peso", 2, "MX$"],
  ["MXV", "Mexican Unidad de Inversion (UDI)", 2, "MXV"],
  ["MYR", "Malaysian Ringgit", 2, "RM"],
  ["MZN", "Mozambique Metical", 2, "MZN"],
  ["NAD", "Namibia Dollar", 2, "NAD"],
  ["NGN", "Naira", 2, "NGN"],
  ["NIO", "Cordoba Oro", 2, "NIO"],
  ["NOK", "Norwegian Krone", 2, "kr"],
  ["NPR", "Nepalese Rupee", 2, "NPR"],
  ["NZD", "New Zealand Dollar", 2, "NZ$"],
  ["OMR", "Rial Omani", 3, "OMR"],
  ["PAB", "Balboa", 2, "PAB"],
  ["PEN", "Sol", 2, "S/"],
  ["PGK", "Kina", 2, "PGK"],
  ["PHP", "Philippine Peso", 2, "₱"],
  ["PKR", "Pakistan Rupee", 2, "PKR"],
  ["PLN", "Zloty", 2, "zł"],
  ["PYG", "Guarani", 0, "PYG"],
  ["QAR", "Qatari Rial", 2, "QAR"],
  ["RON", "Romanian Leu", 2, "lei"],
  ["RSD", "Serbian Dinar", 2, "RSD"],
  ["RUB", "Russian Ruble", 2, "₽"],
  ["RWF", "Rwanda Franc", 0, "RWF"],
  ["SAR", "Saudi Riyal", 2, "SAR"],
  ["SBD", "Solomon Islands Dollar", 2, "SBD"],
  ["SCR", "Seychelles Rupee", 2, "SCR"],
  ["SDG", "Sudanese Pound", 2, "SDG"],
  ["SEK", "Swedish Krona", 2, "kr"],
  ["SGD", "Singapore Dollar", 2, "S$"],
  ["SHP", "Saint Helena Pound", 2, "SHP"],
  ["SLE", "Leone", 2, "SLE"],
  ["SOS", "Somali Shilling", 2, "SOS"],
  ["SRD", "Surinam Dollar", 2, "SRD"],
  ["SSP", "South Sudanese Pound", 2, "SSP"],
  ["STN", "Dobra", 2, "STN"],
  ["SVC", "El Salvador Colon", 2, "SVC"],
  ["SYP", "Syrian Pound", 2, "SYP"],
  ["SZL", "Lilangeni", 2, "SZL"],
  ["THB", "Baht", 2, "฿"],
  ["TJS", "Somoni", 2, "TJS"],
  ["TMT", "Turkmenistan New Manat", 2, "TMT"],
  ["TND", "Tunisian Dinar", 3, "TND"],
  ["TOP", "Pa’anga", 2, "TOP"],
  ["TRY", "Turkish Lira", 2, "₺"],
  ["TTD", "Trinidad and Tobago Dollar", 2, "TTD"],
  ["TWD", "New Taiwan Dollar", 2, "NT$"],
  ["TZS", "Tanzanian Shilling", 2, "TZS"],
  ["UAH", "Hryvnia", 2, "UAH"],
  ["UGX", "Uganda Shilling", 0, "UGX"],
  ["USD", "US Dollar", 2, "$"],
  ["USN", "US Dollar (Next day)", 2, "USN"],
  ["UYI", "Uruguay Peso en Unidades Indexadas (UI)", 0, "UYI"],
  ["UYU", "Peso Uruguayo", 2, "$U"],
  ["UYW", "Unidad Previsional", 4, "UYW"],
  ["UZS", "Uzbekistan Sum", 2, "UZS"],
  ["VED", "Bolívar Soberano", 2, "VED"],
  ["VES", "Bolívar Soberano", 2, "VES"],
  ["VND", "Dong", 0, "₫"],
  ["VUV", "Vatu", 0, "VUV"],
  ["WST", "Tala", 2, "WST"],
  ["XAD", "Arab Accounting Dinar", 2, "XAD"],
  ["XAF", "CFA Franc BEAC", 0, "XAF"],
  ["XCD", "East Caribbean Dollar", 2, "XCD"],
  ["XCG", "Caribbean Guilder", 2, "XCG"],
  ["XOF", "CFA Franc BCEAO", 0, "XOF"],
  ["XPF", "CFP Franc", 0, "XPF"],
  ["YER", "Yemeni Rial", 2, "YER"],
  ["ZAR", "Rand", 2, "R"],
  ["ZMW", "Zambian Kwacha", 2, "ZMW"],
  ["ZWG", "Zimbabwe Gold", 2, "ZWG"],
] as const;

export const CURRENCIES: readonly Currency[] = definitions.map(([code, name, minorUnits, symbol]) => ({
  code, name, minorUnits, symbol, symbolPosition: 'before', thousandsSeparator: ',', decimalSeparator: '.',
}));
export const CURRENCY_CODES: readonly string[] = CURRENCIES.map(currency => currency.code);
const lookup = new Map(CURRENCIES.map(currency => [currency.code, currency]));

export function getCurrency(code: string): Currency {
  const currency = lookup.get(code);
  if (!currency) throw new Error(`Unsupported currency: ${code}`);
  return currency;
}

export function isValidCurrency(code: string): boolean {
  return lookup.has(code);
}

export function parseCurrencyAmount(amount: string, currencyCode: string): string {
  const { minorUnits } = getCurrency(currencyCode);
  if (!/^\d{1,15}(?:\.\d{1,4})?$/.test(amount)) throw new Error('Invalid amount format');
  const [whole, fractional = ''] = amount.split('.');
  if (fractional.length > minorUnits) throw new Error('Too many decimal places');
  return BigInt(whole + fractional.padEnd(minorUnits, '0')).toString();
}

export function formatCurrency(amountMinor: string, currencyCode: string): string {
  const { minorUnits, symbol } = getCurrency(currencyCode);
  if (!/^\d+$/.test(amountMinor)) throw new Error('Invalid minor-unit amount');
  const padded = amountMinor.padStart(minorUnits + 1, '0');
  const amount = minorUnits ? `${padded.slice(0, -minorUnits)}.${padded.slice(-minorUnits)}` : padded;
  return `${symbol} ${amount}`;
}

export const DEFAULT_CURRENCY = 'USD';
