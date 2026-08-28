import type { ImageSourcePropType } from 'react-native';

export const EMOJI_SOURCES = {
  hamburger: require('../../assets/emojis/hamburger.png'),
  automobile: require('../../assets/emojis/automobile.png'),
  'fuel-pump': require('../../assets/emojis/fuel-pump.png'),
  'shopping-bags': require('../../assets/emojis/shopping-bags.png'),
  'light-bulb': require('../../assets/emojis/light-bulb.png'),
  'clapper-board': require('../../assets/emojis/clapper-board.png'),
  pill: require('../../assets/emojis/pill.png'),
  house: require('../../assets/emojis/house.png'),
  'money-bag': require('../../assets/emojis/money-bag.png'),
  'currency-exchange': require('../../assets/emojis/currency-exchange.png'),
  sparkles: require('../../assets/emojis/sparkles.png'),
  airplane: require('../../assets/emojis/airplane.png'),
  'credit-card': require('../../assets/emojis/credit-card.png'),
  briefcase: require('../../assets/emojis/briefcase.png'),
  popcorn: require('../../assets/emojis/popcorn.png'),
  headphone: require('../../assets/emojis/headphone.png'),
  package: require('../../assets/emojis/package.png'),
  'high-voltage': require('../../assets/emojis/high-voltage.png'),
  'hot-beverage': require('../../assets/emojis/hot-beverage.png'),
  receipt: require('../../assets/emojis/receipt.png'),
  bank: require('../../assets/emojis/bank.png'),
  'wrapped-gift': require('../../assets/emojis/wrapped-gift.png'),
  'steaming-bowl': require('../../assets/emojis/steaming-bowl.png'),
  'fork-and-knife': require('../../assets/emojis/fork-and-knife.png'),
  'movie-camera': require('../../assets/emojis/movie-camera.png'),
  'film-frames': require('../../assets/emojis/film-frames.png'),
  search: require('../../assets/emojis/search.png'),
  'check-mark': require('../../assets/emojis/check-mark.png'),
} as const;

export type EmojiKey = keyof typeof EMOJI_SOURCES;

const CATEGORY_EMOJI: Record<string, EmojiKey> = {
  food: 'hamburger',
  shopping: 'shopping-bags',
  transport: 'automobile',
  utilities: 'light-bulb',
  entertainment: 'clapper-board',
  health: 'pill',
  housing: 'house',
  other: 'sparkles',
  income: 'money-bag',
  transfer: 'currency-exchange',
};

const MERCHANT_EMOJI: Record<string, EmojiKey> = {
  Swiggy: 'steaming-bowl',
  Zomato: 'hamburger',
  Starbucks: 'hot-beverage',
  "Domino's": 'hamburger',
  BigBasket: 'fork-and-knife',
  EazyDiner: 'fork-and-knife',
  'Third Wave Coffee': 'hot-beverage',
  "Nature's Basket": 'fork-and-knife',
  Box8: 'steaming-bowl',
  Social: 'fork-and-knife',
  FreshMenu: 'steaming-bowl',
  Dunzo: 'package',
  Netflix: 'popcorn',
  Spotify: 'headphone',
  'PVR Cinemas': 'popcorn',
  BookMyShow: 'clapper-board',
  SonyLIV: 'film-frames',
  Amazon: 'package',
  Myntra: 'shopping-bags',
  Flipkart: 'package',
  IKEA: 'house',
  Decathlon: 'shopping-bags',
  Croma: 'package',
  Salary: 'money-bag',
  'Freelance Project': 'briefcase',
  'Client Invoice': 'briefcase',
  Dividend: 'money-bag',
  'HP Petrol': 'fuel-pump',
  'Uber Ride': 'automobile',
  Uber: 'automobile',
  Ola: 'automobile',
  'Delhi Metro': 'automobile',
  FASTag: 'automobile',
  IRCTC: 'airplane',
  'Electricity Bill': 'high-voltage',
  'Airtel Broadband': 'light-bulb',
  'Jio Fiber': 'light-bulb',
  'Water Bill': 'light-bulb',
  'Indane Gas': 'fuel-pump',
  'Apollo Pharmacy': 'pill',
  'Cult.fit': 'sparkles',
  'Amazon Pay': 'credit-card',
  'Self Transfer': 'currency-exchange',
};

export function getEmojiKey(category: string, merchant?: string): EmojiKey {
  if (merchant && MERCHANT_EMOJI[merchant]) return MERCHANT_EMOJI[merchant];
  return CATEGORY_EMOJI[category] ?? 'sparkles';
}

export function getEmojiSource(category: string, merchant?: string): ImageSourcePropType {
  return EMOJI_SOURCES[getEmojiKey(category, merchant)];
}

export function hexAlpha(hex: string, alpha: string): string {
  const h = hex.replace('#', '');
  if (h.length === 8) return `#${h.slice(0, 6)}${alpha}`;
  return `#${h}${alpha}`;
}
