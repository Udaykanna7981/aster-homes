INSERT INTO properties (
  slug, title, description, city, locality, address, listing_type, property_type,
  bhk, bathrooms, area_sqft, price, furnishing, image_url, images, amenities,
  available_from, contact_name, contact_phone, is_featured, is_sample
) VALUES
  (
    'sample-whitefield-rent-2bhk-garden-court',
    'Bright 2 BHK Apartment near Whitefield Metro',
    'Sample demonstration listing featuring a sunlit living room, covered balcony, modular kitchen storage, and easy access to ITPL and Whitefield Metro station. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Whitefield', 'Sample Block B, ITPL Main Road, Whitefield, Bengaluru 560066',
    'rent', 'full_house', 2, 2, 1120, 32000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Balcony', 'Lift', 'Covered Parking', 'Power Backup', '24/7 Security'],
    '2026-12-01', 'Sample Owner — Ananya R.', '+91 98000 00101', TRUE, TRUE
  ),
  (
    'sample-whitefield-buy-3bhk-lake-view',
    'Spacious 3 BHK Villa-Style Residence in Whitefield',
    'Sample demonstration purchase listing offering an expansive family living area, landscaped community walkways, and a private terrace sit-out. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Whitefield', 'Sample Villa Enclave, Varthur Main Road, Whitefield, Bengaluru 560066',
    'buy', 'villa', 3, 3, 1880, 14800000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Gym', 'Clubhouse', 'Security', 'Balcony', 'Covered Parking'],
    '2026-12-15', 'Sample Advisor — Karthik M.', '+91 98000 00102', TRUE, TRUE
  ),
  (
    'sample-whitefield-commercial-office',
    'Plug-and-Play Office Suite near Hoodi Circle',
    'Sample commercial office listing with an open 24-seat work floor, glass conference room, and biometric access control. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Whitefield', 'Sample Tech Park, 3rd Floor, Whitefield Main Road, Bengaluru 560048',
    'commercial', 'office', NULL, 2, 1500, 95000, 'fully_furnished',
    'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Power Backup', 'Visitor Parking', 'Meeting Room', 'High-Speed Fiber'],
    '2026-12-01', 'Sample Commercial Desk — Vivek S.', '+91 98000 00103', FALSE, TRUE
  ),
  (
    'sample-whitefield-pg-private-room',
    'Furnished Private PG Room with Meals in Whitefield',
    'Sample PG/Hostel room listing featuring an attached bathroom, study desk, high-speed Wi-Fi, and daily housekeeping. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Whitefield', 'Sample Residency, Borewell Road, Whitefield, Bengaluru 560066',
    'rent', 'pg_hostel', NULL, 1, 220, 14500, 'fully_furnished',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Wi-Fi', 'Laundry', 'Meals Available', 'Housekeeping'],
    '2026-12-01', 'Sample Host — Meera N.', '+91 98000 00104', FALSE, TRUE
  ),
  (
    'sample-electronic-city-rent-1bhk',
    'Compact 1 BHK Close to Electronic City Phase 1',
    'Sample rental home with a separate kitchen, airy bedroom, and quick access to the Hosur Road elevated expressway. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Electronic City', 'Sample Street 4, Neeladri Nagar, Electronic City Phase 1, Bengaluru 560100',
    'rent', 'full_house', 1, 1, 690, 18500, 'unfurnished',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Lift', 'Two-Wheeler Parking', '24/7 Water Supply'],
    '2026-12-05', 'Sample Owner — Suresh K.', '+91 98000 00105', FALSE, TRUE
  ),
  (
    'sample-electronic-city-buy-2bhk',
    'Well-Planned 2 BHK Apartment in Electronic City',
    'Sample purchase apartment with two spacious bedrooms, a dedicated utility balcony, and landscaped resident courtyard. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Electronic City', 'Sample Enclave, Doddathoguru, Electronic City, Bengaluru 560100',
    'buy', 'apartment', 2, 2, 1080, 7600000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Children Play Area', 'Security', 'Utility Room', 'Covered Parking'],
    '2026-12-20', 'Sample Advisor — Deepa V.', '+91 98000 00106', FALSE, TRUE
  ),
  (
    'sample-electronic-city-flatmates-3bhk',
    'Single Room in Shared 3 BHK near Infosys Gate',
    'Sample flatmate listing offering a sunlit bedroom in a furnished 3 BHK shared with working professionals. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Electronic City', 'Sample Towers, Konappana Agrahara, Electronic City, Bengaluru 560100',
    'rent', 'flatmates', 3, 1, 210, 12500, 'fully_furnished',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Wi-Fi', 'Kitchen Access', 'Housekeeping', 'Washing Machine'],
    '2026-12-01', 'Sample Flatmate — Rohan P.', '+91 98000 00107', FALSE, TRUE
  ),
  (
    'sample-marathahalli-rent-2bhk',
    'Sunlit 2 BHK Between Marathahalli & Brookefield',
    'Sample fully furnished rental home featuring cross ventilation, queen beds, sofa set, and reserved basement parking. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Marathahalli', 'Sample Crescent, Kundalahalli Gate, Marathahalli, Bengaluru 560037',
    'rent', 'full_house', 2, 2, 1180, 36000, 'fully_furnished',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Balcony', 'Lift', 'Reserved Parking', 'Power Backup'],
    '2026-12-10', 'Sample Owner — Priya T.', '+91 98000 00108', FALSE, TRUE
  ),
  (
    'sample-marathahalli-commercial-shop',
    'Street-Facing Retail Showroom in Marathahalli',
    'Sample ground-floor commercial shop with wide glass frontage suitable for boutique retail, pharmacy, or cafe use. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Marathahalli', 'Sample Arcade, Outer Ring Road, Marathahalli, Bengaluru 560037',
    'commercial', 'shop', NULL, 1, 720, 68000, 'unfurnished',
    'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Ground Floor', 'Signage Frontage', 'Customer Parking'],
    '2026-12-01', 'Sample Commercial Desk — Ajay B.', '+91 98000 00109', FALSE, TRUE
  ),
  (
    'sample-marathahalli-pg-twin-sharing',
    'Twin-Sharing Managed PG near Spice Garden',
    'Sample twin-sharing accommodation with individual wardrobes, high-speed internet, and shared dining lounge. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Marathahalli', 'Sample Lane 2, Spice Garden Layout, Marathahalli, Bengaluru 560037',
    'rent', 'pg_hostel', NULL, 1, 260, 10500, 'fully_furnished',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Wi-Fi', 'Laundry', 'Dining Area', 'CCTV'],
    '2026-12-01', 'Sample Host — Kavita D.', '+91 98000 00110', FALSE, TRUE
  ),
  (
    'sample-sarjapur-buy-3bhk',
    'Family-Sized 3 BHK Apartment off Sarjapur Road',
    'Sample purchase residence featuring a walk-in balcony, utility space, and access to landscaped podium gardens. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Sarjapur Road', 'Sample Parkview, Kaikondrahalli, Sarjapur Road, Bengaluru 560035',
    'buy', 'apartment', 3, 3, 1740, 14200000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Garden', 'Balcony', 'Security', 'Swimming Pool', 'Clubhouse'],
    '2026-12-18', 'Sample Advisor — Nikhil G.', '+91 98000 00111', TRUE, TRUE
  ),
  (
    'sample-sarjapur-rent-2bhk',
    'Quiet 2 BHK with Study Balcony on Sarjapur Road',
    'Sample rental home in a low-rise residential block with dedicated utility area and peaceful green views. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Sarjapur Road', 'Sample Meadows, Doddakannelli, Sarjapur Road, Bengaluru 560035',
    'rent', 'full_house', 2, 2, 1060, 29500, 'unfurnished',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Balcony', 'Utility Area', 'Two-Wheeler Parking'],
    '2026-12-08', 'Sample Owner — Rajesh L.', '+91 98000 00112', FALSE, TRUE
  ),
  (
    'sample-sarjapur-buy-plot',
    'East-Facing Residential Plot near Sarjapur-Attibele Road',
    'Sample gated-layout residential plot with paved internal roads, underground cabling, and boundary avenue plantation. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Sarjapur Road', 'Sample Enclave Plot 42, Sompura Gate, Sarjapur Road, Bengaluru 562125',
    'buy', 'plot', NULL, 0, 1500, 8250000, 'not_applicable',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Gated Community', 'Paved Roads', '24/7 Security', 'Park Access'],
    '2026-12-01', 'Sample Advisor — Sanjay H.', '+91 98000 00113', FALSE, TRUE
  ),
  (
    'sample-hsr-rent-2bhk',
    '2 BHK Apartment near HSR Layout Sector 2 Park',
    'Sample rental apartment featuring a bright living room, modular kitchen, and walkable access to cafes and parks. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'HSR Layout', 'Sample 19th Cross, Sector 2, HSR Layout, Bengaluru 560102',
    'rent', 'full_house', 2, 2, 1240, 41000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Lift', 'Balcony', 'Security', 'Power Backup'],
    '2026-12-01', 'Sample Owner — Divya C.', '+91 98000 00114', TRUE, TRUE
  ),
  (
    'sample-hsr-buy-3bhk',
    'Corner 3 BHK Residence in HSR Layout Sector 1',
    'Sample purchase apartment with three well-ventilated bedrooms, wooden flooring in the master suite, and a work-from-home nook. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'HSR Layout', 'Sample 27th Main Road, Sector 1, HSR Layout, Bengaluru 560102',
    'buy', 'apartment', 3, 3, 1580, 18600000, 'fully_furnished',
    'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Balcony', 'Power Backup', 'Covered Parking', 'Gym'],
    '2026-12-15', 'Sample Advisor — Arjun K.', '+91 98000 00115', FALSE, TRUE
  ),
  (
    'sample-btm-flatmates-2bhk',
    'Private Bedroom in Shared 2 BHK in BTM 2nd Stage',
    'Sample flatmate accommodation in a clean two-bedroom flat with shared kitchen appliances and sunlit balcony. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'BTM Layout', 'Sample 7th Cross, BTM 2nd Stage, Bengaluru 560076',
    'rent', 'flatmates', 2, 1, 175, 11500, 'fully_furnished',
    'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Wi-Fi', 'Kitchen Access', 'Wardrobe', 'Refrigerator'],
    '2026-12-01', 'Sample Flatmate — Sneha J.', '+91 98000 00116', FALSE, TRUE
  ),
  (
    'sample-btm-rent-pg',
    'Single Occupancy Furnished PG near Udupi Garden',
    'Sample PG/Hostel single room with attached bath, daily laundry pickup, and fast access to Silk Board junction. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'BTM Layout', 'Sample 16th Main, BTM 1st Stage, Bengaluru 560029',
    'rent', 'pg_hostel', NULL, 1, 205, 13500, 'fully_furnished',
    'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Wi-Fi', 'Housekeeping', 'Laundry', 'Power Backup'],
    '2026-12-01', 'Sample Host — Prakash R.', '+91 98000 00117', FALSE, TRUE
  ),
  (
    'sample-btm-commercial-office',
    'Compact Startup Office Floor in BTM 2nd Stage',
    'Sample commercial office space ideal for a 12–15 person team, featuring reception area and glass cabin. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'BTM Layout', 'Sample Complex, Outer Ring Road, BTM 2nd Stage, Bengaluru 560076',
    'commercial', 'office', NULL, 1, 980, 58000, 'semi_furnished',
    'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Power Backup', 'Meeting Room', 'Visitor Access', 'Pantry'],
    '2026-12-05', 'Sample Commercial Desk — Vikram N.', '+91 98000 00118', FALSE, TRUE
  ),
  (
    'sample-koramangala-rent-3bhk',
    'Modern 3 BHK Residence in Koramangala 4th Block',
    'Sample rental residence in a tree-lined street of Koramangala 4th Block with wide balconies and modular kitchen. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Koramangala', 'Sample 8th Main, 4th Block, Koramangala, Bengaluru 560034',
    'rent', 'full_house', 3, 3, 1650, 62000, 'fully_furnished',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Lift', 'Covered Parking', 'Balcony', 'AC', 'Security'],
    '2026-12-10', 'Sample Owner — Siddharth M.', '+91 98000 00119', TRUE, TRUE
  ),
  (
    'sample-koramangala-commercial-building',
    'Boutique Commercial Building near Sony World Signal',
    'Sample multi-floor commercial building suitable for a flagship studio, clinic, or corporate regional hub. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Koramangala', 'Sample 80 Feet Road, 6th Block, Koramangala, Bengaluru 560095',
    'commercial', 'commercial_building', NULL, 4, 4200, 295000, 'semi_furnished',
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Passenger Lift', '100% Power Backup', 'Basement Parking', 'Reception Lobby'],
    '2026-12-20', 'Sample Commercial Desk — Nisha A.', '+91 98000 00120', TRUE, TRUE
  ),
  (
    'sample-indiranagar-rent-2bhk',
    'Designer 2 BHK off 100 Feet Road, Indiranagar',
    'Sample rental apartment steps away from Indiranagar metro and dining avenues, featuring warm wooden finishes. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Indiranagar', 'Sample 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    'rent', 'full_house', 2, 2, 1300, 54000, 'fully_furnished',
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Balcony', 'Modular Kitchen', 'Covered Parking', 'Security'],
    '2026-12-05', 'Sample Owner — Tara S.', '+91 98000 00121', FALSE, TRUE
  ),
  (
    'sample-indiranagar-buy-independent-house',
    '4 BHK Independent House in Defence Colony, Indiranagar',
    'Sample independent duplex house with a landscaped courtyard, private car porch, and rooftop study terrace. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Indiranagar', 'Sample 5th Cross, Defence Colony, Indiranagar, Bengaluru 560038',
    'buy', 'independent_house', 4, 4, 2950, 38500000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Private Garden', 'Terrace', '2 Car Parking', 'Solar Water Heater'],
    '2027-01-01', 'Sample Advisor — Vikramaditya P.', '+91 98000 00122', TRUE, TRUE
  ),
  (
    'sample-bellandur-rent-2bhk',
    'Lake-Facing 2 BHK Apartment in Bellandur',
    'Sample rental apartment overlooking green lakefront trails with quick commute to Ecospace and ORR tech parks. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Bellandur', 'Sample Green Glen Layout, Bellandur, Bengaluru 560103',
    'rent', 'full_house', 2, 2, 1210, 38000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Gym', 'Swimming Pool', 'Lift', 'Covered Parking', 'Balcony'],
    '2026-12-01', 'Sample Owner — Aditi B.', '+91 98000 00123', FALSE, TRUE
  ),
  (
    'sample-bellandur-buy-3bhk',
    'High-Rise 3 BHK Apartment near Ecospace, Bellandur',
    'Sample purchase apartment on a higher floor with panoramic skyline views and clubhouse amenities. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Bellandur', 'Sample Outer Ring Road, Devarabisanahalli, Bellandur, Bengaluru 560103',
    'buy', 'apartment', 3, 3, 1690, 15900000, 'semi_furnished',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Clubhouse', 'Swimming Pool', '24/7 Security', 'Covered Parking'],
    '2026-12-22', 'Sample Advisor — Harish V.', '+91 98000 00124', FALSE, TRUE
  ),
  (
    'sample-hebbal-buy-4bhk',
    'Skyline 4 BHK Penthouse Apartment in Hebbal',
    'Sample luxury purchase residence overlooking Hebbal Lake with private deck, double-height living room, and airport connectivity. Note: Demonstration data only, not a verified real-world listing.',
    'Bengaluru', 'Hebbal', 'Sample Bellary Road, Hebbal Kempapura, Bengaluru 560024',
    'buy', 'apartment', 4, 4, 2480, 24500000, 'fully_furnished',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'
    ],
    ARRAY['Private Deck', 'Infinity Pool', 'Concierge', '2 Car Parking', 'Gym'],
    '2026-12-25', 'Sample Advisor — Nandini S.', '+91 98000 00125', FALSE, TRUE
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  city = EXCLUDED.city,
  locality = EXCLUDED.locality,
  address = EXCLUDED.address,
  listing_type = EXCLUDED.listing_type,
  property_type = EXCLUDED.property_type,
  bhk = EXCLUDED.bhk,
  bathrooms = EXCLUDED.bathrooms,
  area_sqft = EXCLUDED.area_sqft,
  price = EXCLUDED.price,
  furnishing = EXCLUDED.furnishing,
  image_url = EXCLUDED.image_url,
  images = EXCLUDED.images,
  amenities = EXCLUDED.amenities,
  available_from = EXCLUDED.available_from,
  contact_name = EXCLUDED.contact_name,
  contact_phone = EXCLUDED.contact_phone,
  is_featured = EXCLUDED.is_featured,
  is_sample = EXCLUDED.is_sample;
