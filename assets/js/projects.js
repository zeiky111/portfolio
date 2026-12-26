// Add your projects here - each entry will appear in the portfolio
const projects = [
  {
    id: 1,
    title: 'Kasalo.ca',
    category: 'business',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Filipino catering website with menus, party trays, packages, gallery, and inquiry form.',
    externalLink: 'https://kasalo.ca',
    thumbnail: 'assets/images/kasalo-thumb.svg',
    caseStudy: 'Live Filipino catering site for Kasalo in Langley, BC. The website showcases solo sets, family trays, party trays, catering packages, a gallery of dishes, contact details, and an inquiry/order form for customers to browse and place requests easily.'
  },
  {
    id: 2,
    title: 'Cater',
    category: 'business',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'High-end Filipino catering site focused on refined menus, services, and reservations.',
    externalLink: 'https://zeiky111.github.io/cater/',
    thumbnail: 'assets/images/cater-thumb.svg',
    caseStudy: 'A premium Filipino catering landing page centered on curated signature dishes, service offerings, brand storytelling, and contact actions. The design positions the business as a modern hospitality brand with a polished editorial feel.'
  },
  {
    id: 3,
    title: 'Cater 2.0',
    category: 'business',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Premium Filipino catering concept with curated menus, elegant storytelling, and luxury event presentation.',
    externalLink: 'https://zeiky111.github.io/cater/cater2/index.html',
    thumbnail: 'assets/images/cater2-thumb.svg',
    caseStudy: 'An elevated catering concept branded as Mayon Atelier. The site presents refined Filipino fine dining, signature tasting menus, luxury event branding, and editorial-style sections that highlight hospitality, craftsmanship, and a premium dining experience.'
  },
  {
    id: 4,
    title: 'Resort Website',
    category: 'business',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Resort and hospitality website with booking-focused presentation and room showcase.',
    externalLink: 'https://zeiky111.github.io/resort/',
    thumbnail: 'assets/images/resort-thumb.svg',
    caseStudy: 'A resort-themed website designed around hospitality marketing and booking intent. The structure is built to highlight rooms, amenities, promotional content, and reservation-focused calls to action with a polished presentation.'
  },
  {
    id: 5,
    title: 'Resort 2.0',
    category: 'business',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Refined resort website with cleaner structure, smoother navigation, and stronger mobile responsiveness.',
    externalLink: 'https://zeiky111.github.io/resort/resort2/index.html',
    thumbnail: 'assets/images/resort2-thumb.svg',
    caseStudy: 'A second resort version with a more polished interface, clearer visual hierarchy, and improved responsiveness. It keeps the hospitality and booking focus while presenting the content in a cleaner, more modern, and mobile-friendly layout.'
  },
  {
    id: 6,
    title: 'Travel Portal',
    category: 'business',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Travel website for destination discovery, package browsing, and trip-planning flow.',
    externalLink: 'https://zeiky111.github.io/travel/public/index.html',
    thumbnail: 'assets/images/travel-thumb.svg',
    caseStudy: 'A travel portal designed for discovering destinations, exploring travel packages, and following a simple booking flow. The structure combines visual destination browsing with reservation-friendly content to support trip planning and customer inquiries.'
  },
  {
    id: 7,
    title: 'Coffee Hub',
    category: 'system',
    tags: ['Django', 'Python', 'POS'],
    description: 'Multi-page coffee shop system with landing page, QR menu, POS, kitchen, and admin tools.',
    externalLink: 'https://zeiky111.github.io/coffee/',
    thumbnail: 'assets/images/coffee-thumb.svg',
    caseStudy: 'A complete coffee shop system branded as Brew & Bean. The project includes a landing page, dashboard, QR menu, order entry, POS system, kitchen display, table management, and admin dashboard for end-to-end cafe operations.'
  },
  {
    id: 8,
    title: 'Rev – Real Estate Broker',
    category: 'business',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Professional real estate website for residential, commercial, and investment property services in Las Vegas.',
    externalLink: 'https://zeiky111.github.io/rev/',
    thumbnail: 'assets/images/rev-thumb.svg',
    caseStudy: 'A real estate broker landing page for Art Funding Real Estate. The site showcases residential, commercial, and investment property services with multi-page sections for about, services, contact, and application. Features include local market knowledge positioning, service highlights, and consultation booking integration.'
  },
  {
    id: 9,
    title: 'Shop',
    category: 'ecommerce',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'E-commerce platform with product browsing, shopping cart, and checkout flow.',
    externalLink: 'https://zeiky111.github.io/shop/',
    thumbnail: 'assets/images/shop-thumb.svg',
    caseStudy: 'An e-commerce platform designed for product discovery and purchase. Features include product catalog browsing, shopping cart management, and a streamlined checkout experience.'
  },
  {
    id: 10,
    title: 'Kumpas',
    category: 'system',
    tags: ['HTML', 'CSS', 'JavaScript'],
    description: 'Sign language learning platform with a secure login and account access.',
    externalLink: 'https://kumpass-frontend.onrender.com/login.html',
    thumbnail: 'assets/images/kumpas-thumb.svg',
    caseStudy: 'A sign language learning platform for KUMPAS. The project features a welcome login page with email or username sign-in, password access, forgot-password recovery, and sign-up entry for new learners, all designed to get users into their learning journey quickly.'
  },
  {
    id: 11,
    title: 'Invoice Generator',
    category: 'system',
    tags: ['Google Sheets', 'Google Docs', 'Apps Script', 'Automation'],
    description: 'Automation that turns a spreadsheet row into a PDF invoice and emails it to the client.',
    thumbnail: 'assets/images/invoice-thumb.svg',
    caseStudy: 'A workflow automation built with Google Sheets, Google Docs, and Google Apps Script. Each row in the invoice sheet is validated, filled into a Docs template, exported as a PDF, saved to Drive, and emailed to the client. The row then records the PDF link, the sent time, and its status, and any error is shown on the row so it can be fixed and retried. Optional 15-minute auto-send removes manual invoicing steps.'
  }
];
