/* ==========================================================================
   Sanskruti Banquet — Structured Venue Data
   Note: Verified details are separated from clearly labelled illustrative data
   and owner-supplied photograph placeholders.
   ========================================================================== */

const VENUE_DATA = {
  business: {
    name: 'Sanskruti Banquet',
    address:
      'Kedarmal Road, Shri. B. L. Murarka Marg, Malad East, Mumbai, Maharashtra 400097, India.',
    phoneDisplay: '+91 98200 38072',
    phoneHref: 'tel:+919820038072',
    whatsappHref: 'https://wa.me/919820038072',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Sanskruti+Banquet+Kedarmal+Road+Malad+East+Mumbai'
  },

  gallery: [
    {
      id: 'interior',
      category: 'Interior',
      imagePath: 'images/interior.jpg',
      title: 'Main Banquet Hall Interior',
      description:
        'Wide-angle view of the indoor air-conditioned banquet hall, ceiling lighting, and marble-finish flooring.',
      ownerPhotoNeeded: 'Owner Photo Required: Save as images/interior.jpg'
    },
    {
      id: 'stage',
      category: 'Stage',
      imagePath: 'images/stage.jpg',
      title: 'Ceremonial Wedding Stage',
      description:
        'Elevated mandap and reception stage backdrop decorated for weddings and engagement ceremonies.',
      ownerPhotoNeeded: 'Owner Photo Required: Save as images/stage.jpg'
    },
    {
      id: 'seating',
      category: 'Seating',
      imagePath: 'images/seating.jpg',
      title: 'Guest Seating Arrangements',
      description:
        'Flexible theatre-style and round-table banquet seating configurations for 80 to 200+ guests.',
      ownerPhotoNeeded: 'Owner Photo Required: Save as images/seating.jpg'
    },
    {
      id: 'decor',
      category: 'Decoration',
      imagePath: 'images/decor.jpg',
      title: 'Wedding & Floral Decoration',
      description:
        'Custom floral drapes, entrance foyer styling, and warm ambient lighting tailored to event themes.',
      ownerPhotoNeeded: 'Owner Photo Required: Save as images/decor.jpg'
    },
    {
      id: 'dining',
      category: 'Dining',
      imagePath: 'images/dining.jpg',
      title: 'Dining & Buffet Arrangements',
      description:
        'Dedicated dining area with organized buffet counters and comfortable hospitality service.',
      ownerPhotoNeeded: 'Owner Photo Required: Save as images/dining.jpg'
    }
  ],

  events: [
    {
      code: '01',
      title: 'Weddings',
      description:
        'Traditional wedding ceremonies with coordinated mandap styling, guest seating, and warm hospitality.'
    },
    {
      code: '02',
      title: 'Wedding Receptions',
      description:
        'Grand evening receptions featuring stage backdrops, ambient lighting, and curated dining service.'
    },
    {
      code: '03',
      title: 'Engagement Ceremonies',
      description:
        'Intimate ring ceremonies and sangeet gatherings tailored for families and close guests.'
    },
    {
      code: '04',
      title: 'Birthday Celebrations',
      description:
        'Milestone birthdays and themed family celebrations in a comfortable air-conditioned setting.'
    },
    {
      code: '05',
      title: 'Anniversary Celebrations',
      description:
        'Memorable silver, golden, and family anniversary dinners with personalized decor.'
    },
    {
      code: '06',
      title: 'Corporate Functions',
      description:
        'Conferences, seminars, award evenings, and business luncheons in Malad East.'
    },
    {
      code: '07',
      title: 'Family Gatherings',
      description:
        'Baby showers, naming ceremonies, and festive get-togethers with attentive venue support.'
    }
  ],

  facilities: [
    {
      name: 'Air Conditioning',
      status: 'Listed — Confirm Specs',
      description: 'Climate-controlled indoor banquet hall for year-round guest comfort.'
    },
    {
      name: 'Catering Services',
      status: 'Listed — Confirm Menu',
      description: 'In-house vegetarian catering options; menu customization upon venue consultation.'
    },
    {
      name: 'Decoration & Floral Styling',
      status: 'Listed — Confirm Scope',
      description: 'In-house stage, mandap, and theme decoration tailored to your occasion.'
    },
    {
      name: 'Dining Arrangements',
      status: 'Listed — Confirm Capacity',
      description: 'Organized buffet and seated dining setup with dedicated service staff.'
    },
    {
      name: 'Changing Rooms',
      status: 'Listed — Confirm Count',
      description: 'Private air-conditioned changing rooms for the bride, groom, and family.'
    },
    {
      name: 'Parking Provisions',
      status: 'Confirm Availability',
      description: 'Guest parking / valet provisions — confirm exact slots with management.'
    },
    {
      name: 'Lighting & Sound Systems',
      status: 'Confirm Inclusions',
      description: 'Ambient hall lighting, stage spotlights, and audio support for ceremonies.'
    }
  ],

  /* Illustrative sample menu — clearly marked in UI until owner supplies the real menu */
  menu: {
    'Welcome Drinks': [
      { name: 'Kesar Badam Thandai', desc: 'Chilled saffron and almond traditional welcome drink.', tag: 'Illustrative' },
      { name: 'Fresh Mint & Lime Cooler', desc: 'Refreshing citrus cooler served with crushed ice.', tag: 'Illustrative' },
      { name: 'Kokum Sherbet', desc: 'Classic coastal Maharashtrian sweet-tangy refresher.', tag: 'Illustrative' }
    ],
    Starters: [
      { name: 'Paneer Tikka Angara', desc: 'Char-grilled cottage cheese marinated in spiced yogurt.', tag: 'Illustrative' },
      { name: 'Hara Bhara Kebab', desc: 'Crisp spinach, green pea, and herb medallions.', tag: 'Illustrative' },
      { name: 'Crispy Corn & Pepper', desc: 'Golden tossed sweet corn with bell peppers.', tag: 'Illustrative' }
    ],
    'Main Course': [
      { name: 'Paneer Butter Masala', desc: 'Rich tomato-cashew gravy finished with cream and fenugreek.', tag: 'Illustrative' },
      { name: 'Subz Diwani Handi', desc: 'Seasonal vegetables simmered in aromatic spiced gravy.', tag: 'Illustrative' },
      { name: 'Dal Tadka / Dal Makhani', desc: 'Slow-simmered lentils tempered with ghee and spices.', tag: 'Illustrative' }
    ],
    'Indian Breads': [
      { name: 'Butter Naan', desc: 'Soft tandoor-baked flatbread brushed with butter.', tag: 'Illustrative' },
      { name: 'Tandoori Roti', desc: 'Whole-wheat clay oven flatbread.', tag: 'Illustrative' },
      { name: 'Laccha Paratha', desc: 'Flaky layered whole-wheat bread.', tag: 'Illustrative' }
    ],
    'Rice & Biryani': [
      { name: 'Subz Dum Biryani', desc: 'Fragrant basmati rice layered with spiced vegetables and saffron.', tag: 'Illustrative' },
      { name: 'Jeera Pulao', desc: 'Aromatic cumin-tempered basmati rice.', tag: 'Illustrative' }
    ],
    Desserts: [
      { name: 'Warm Gulab Jamun', desc: 'Classic khoya dumplings in cardamom-rose syrup.', tag: 'Illustrative' },
      { name: 'Moong Dal Halwa', desc: 'Slow-roasted lentil dessert with ghee and dry fruits.', tag: 'Illustrative' },
      { name: 'Assorted Ice Cream', desc: 'Choice of vanilla, kesar pista, or chocolate.', tag: 'Illustrative' }
    ]
  },

  /* Unverified / indicative packages — final prices must be confirmed by the owner */
  packages: [
    {
      name: 'Intimate Celebration',
      pricePerPlate: 'Price on Request (Indicative)',
      guests: '80 – 120 Guests',
      featured: false,
      inclusions: [
        'Welcome drinks & 2 starter selections (Illustrative)',
        'Main course, Indian breads, rice & 1 dessert',
        'Air-conditioned banquet hall access',
        'Standard seating & dining arrangement',
        'Basic stage & ambient lighting'
      ]
    },
    {
      name: 'Royal Wedding & Reception',
      pricePerPlate: 'Price on Request (Indicative)',
      guests: '150 – 250 Guests',
      featured: true,
      inclusions: [
        'Welcome drinks & 3 starter selections (Illustrative)',
        'Elaborate vegetarian main course, breads, biryani & 2 desserts',
        'Customized mandap / reception stage decoration',
        'Private changing rooms for family',
        'Dedicated lighting, sound & event coordination'
      ]
    },
    {
      name: 'Corporate & Social Gatherings',
      pricePerPlate: 'Price on Request (Indicative)',
      guests: '80 – 180 Guests',
      featured: false,
      inclusions: [
        'Welcome refreshments & curated buffet lunch/dinner',
        'Theatre or cluster seating configuration',
        'Audio/microphone setup for presentations',
        'Full dining service & hospitality staff'
      ]
    }
  ]
};
