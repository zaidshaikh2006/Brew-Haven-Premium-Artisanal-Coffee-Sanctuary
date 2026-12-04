export const BREW_SIZES = [
  { id: 'Small', label: 'Small (Cup)', extra: 0 },
  { id: 'Medium', label: 'Medium (Regular)', extra: 0.5 },
  { id: 'Large', label: 'Large (Mug)', extra: 1.0 },
];

export const BREW_BEANS = [
  {
    value: 'Masala Chai (Fresh Ginger & Cardamom)',
    title: 'Masala Chai',
    notes: 'Freshly simmered local tea with crushed ginger and green cardamom.',
  },
  {
    value: 'Classic Cappuccino (Steamed Milk Foam)',
    title: 'Classic Cappuccino',
    notes: 'Balanced espresso topped with silky steamed milk and rich foam.',
  },
  {
    value: 'Classic Filter Coffee (Mild Roast)',
    title: 'Classic Filter Coffee',
    notes: 'Smooth traditional brewed coffee—mild, warm, and comforting.',
  },
  {
    value: 'Ginger Lemon Tea (Herbal)',
    title: 'Ginger Lemon Tea',
    notes: 'Soothing warm tea steeped with fresh grated ginger and lemon juice.',
  },
];

export const BREW_MILKS = [
  'Regular Milk',
  'Oat Milk',
  'Almond Milk',
  'No Milk (Plain)',
];

export const BREW_SWEETENERS = [
  'No Sugar',
  'Natural Jaggery',
  'Raw Honey',
];

export const GALLERY_IMAGES = [
  {
    thumb: '/images/food/cappuccino.jpg',
    full: '/images/food/cappuccino.jpg',
    alt: 'Freshly poured Classic Cappuccino with latte heart',
  },
  {
    thumb: '/images/food/masala-chai.jpg',
    full: '/images/food/masala-chai.jpg',
    alt: 'Steaming Masala Chai with cardamom and cinnamon',
  },
  {
    thumb: '/images/food/margherita-pizza.jpg',
    full: '/images/food/margherita-pizza.jpg',
    alt: 'Freshly stone-baked Margherita Flatbread Pizza',
  },
  {
    thumb: '/images/food/butter-croissant.jpg',
    full: '/images/food/butter-croissant.jpg',
    alt: 'Golden flaky freshly baked Butter Croissants',
  },
];

export const VERIFIED_IMAGE_PRESETS = [
  { label: 'Classic Cappuccino', path: '/images/food/cappuccino.jpg' },
  { label: 'Masala Chai', path: '/images/food/masala-chai.jpg' },
  { label: 'Filter Coffee', path: '/images/food/filter-coffee.jpg' },
  { label: 'Ginger Lemon Tea', path: '/images/food/ginger-tea.jpg' },
  { label: 'Cold Coffee', path: '/images/food/cold-coffee.jpg' },
  { label: 'Mango Smoothie', path: '/images/food/mango-smoothie.jpg' },
  { label: 'Fresh Lime Cooler', path: '/images/food/lime-cooler.jpg' },
  { label: 'Margherita Pizza', path: '/images/food/margherita-pizza.jpg' },
  { label: 'Grilled Veg Sandwich', path: '/images/food/veg-sandwich.jpg' },
  { label: 'Vegetable Poha', path: '/images/food/veg-poha.jpg' },
  { label: 'Butter Croissant', path: '/images/food/butter-croissant.jpg' },
  { label: 'Chocolate Brownie', path: '/images/food/chocolate-brownie.jpg' },
];

export const FAQS = [
  {
    id: 1,
    q: 'How do I create an account and log in?',
    a: 'Click Register in the top navigation bar, enter your Full Name, Email Address, and Password. Roast & Hearth automatically generates a unique username for you—use that username and your password to sign in.',
  },
  {
    id: 2,
    q: 'How does Roast & Hearth prevent duplicate table bookings?',
    a: 'Our backend checks real-time table availability per table number (T1–T6), date, and overlapping 60-minute time slots using concurrency-safe locking and database constraints. Cancelled or rejected bookings automatically free the table.',
  },
  {
    id: 3,
    q: 'Can I view or cancel my own orders and table bookings?',
    a: 'Yes! Once logged in, visit My Account (My Orders & Bookings) or use the Track modal to view your personal booking and order history and cancel active requests anytime.',
  },
  {
    id: 4,
    q: 'Are all food photos matched to the exact dishes?',
    a: 'Yes. Every item in both the customer menu and Admin Food Management displays its exact verified dish photo—Cappuccino shows Cappuccino, Cold Coffee shows Cold Coffee, Pizza shows Margherita Pizza, and more.',
  },
];
