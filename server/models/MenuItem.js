import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    desc: { type: String, required: true, trim: true, maxlength: 260 },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      required: true,
      enum: ['hot-drinks', 'cold-drinks', 'savory', 'bakery'],
    },
    popular: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    badge: { type: String, default: '' },
    dietary: [{ type: String, enum: ['vegan', 'gluten-free', 'caffeine-free', 'dairy-free'] }],
    available: { type: Boolean, default: true },
    flavorProfile: {
      body: { type: String, default: 'Balanced' },
      sweetness: { type: String, default: 'Mild' },
      acid: { type: String, default: 'Smooth' },
    },
    image: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
