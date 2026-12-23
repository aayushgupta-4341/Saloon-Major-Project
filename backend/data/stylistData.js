
const stylistData = [
  // 1. Razi's sample stylists
  {
    name: "Rahul Sharma",
    role: "Hair Stylist",
    experience: "5 years",
    category: "Men",
    subcategory: "Hair Care",
    specialization: ["Haircut", "Hair Styling"],
    rating: 4.8,
    reviews: 120,
    about: "Professional hair stylist with 5 years of experience.",
    photo: "",
    certifications: ["Professional Hair Styling"],
    professionalGallery: [],
    services: [
      { name: "Haircut", price: 300, duration: "30 min" },
      { name: "Hair Styling", price: 500, duration: "45 min" }
    ]
  },
  {
    name: "Amit Verma",
    role: "Body Care Specialist",
    experience: "4 years",
    category: "Men",
    subcategory: "Body Care",
    specialization: ["Body Massage", "Skin Care"],
    rating: 4.7,
    reviews: 90,
    about: "Experienced body care specialist.",
    photo: "",
    certifications: ["Body Care Training"],
    professionalGallery: [],
    services: [
      { name: "Body Massage", price: 800, duration: "60 min" }
    ]
  },
  {
    name: "Priya Patil",
    role: "Beauty Specialist",
    experience: "6 years",
    category: "Women",
    subcategory: "Hair Care",
    specialization: ["Haircut", "Hair Treatment"],
    rating: 4.9,
    reviews: 150,
    about: "Professional hair and beauty specialist.",
    photo: "",
    certifications: ["Advanced Hair Styling"],
    professionalGallery: [],
    services: [
      { name: "Haircut", price: 400, duration: "30 min" },
      { name: "Hair Treatment", price: 1200, duration: "60 min" }
    ]
  },
  {
    name: "Neha Sharma",
    role: "Beauty Specialist",
    experience: "4 years",
    category: "Women",
    subcategory: "Body Care",
    specialization: ["Skin Care", "Body Spa"],
    rating: 4.8,
    reviews: 110,
    about: "Specialist in skin care and body spa services.",
    photo: "",
    certifications: ["Beauty Therapy"],
    professionalGallery: [],
    services: [
      { name: "Body Spa", price: 1000, duration: "60 min" }
    ]
  },
  {
    name: "Rohit Kumar",
    role: "Kids Hair Stylist",
    experience: "3 years",
    category: "Children",
    subcategory: "Hair Care",
    specialization: ["Kids Haircut"],
    rating: 4.6,
    reviews: 60,
    about: "Experienced children's hair stylist.",
    photo: "",
    certifications: ["Hair Styling"],
    professionalGallery: [],
    services: [
      { name: "Kids Haircut", price: 200, duration: "20 min" }
    ]
  },
  {
    name: "Anjali More",
    role: "Kids Care Specialist",
    experience: "3 years",
    category: "Children",
    subcategory: "Body Care",
    specialization: ["Kids Skin Care"],
    rating: 4.7,
    reviews: 45,
    about: "Specialist in gentle children's body care.",
    photo: "",
    certifications: ["Beauty Care Training"],
    professionalGallery: [],
    services: [
      { name: "Kids Skin Care", price: 300, duration: "30 min" }
    ]
  },

  // 2. Team's sample stylists
  {
    name: "Priya Sharma",
    role: "Senior Hair Stylist",
    experience: "5 Years",
    category: "Women",
    subcategory: "Hair Care",
    specialization: ["Hair Styling", "Hair Coloring"],
    rating: 4.8,
    reviews: 120,
    about: "Professional hairstylist",
    photo: "",
    certifications: ["Professional Hair Styling"],
    professionalGallery: ["image1.jpg"],
    services: [
      {
        name: "Hair Cut",
        price: 300,
        duration: "30 mins"
      }
    ]
  },
  {
    name: "Rahul Kumar",
    role: "Hair Stylist",
    experience: "3 Years",
    category: "Men",
    subcategory: "Hair Care",
    specialization: ["Hair Cut", "Hair Styling"],
    rating: 4.6,
    reviews: 80,
    about: "Professional hair stylist",
    photo: "",
    certifications: ["Hair Styling Certificate"],
    professionalGallery: ["image2.jpg"],
    services: [
      {
        name: "Hair Cut",
        price: 200,
        duration: "30 mins"
      }
    ]
  },
  {
    name: "Anu",
    role: "Beauty Specialist",
    experience: "4 Years",
    category: "Children",
    subcategory: "Body Care",
    specialization: ["Beauty Care"],
    rating: 4.7,
    reviews: 60,
    about: "Professional beauty specialist",
    photo: "",
    certifications: ["Beauty Care Certificate"],
    professionalGallery: ["image3.jpg"],
    services: [
      {
        name: "Basic Care",
        price: 250,
        duration: "30 mins"
      }
    ]
  }
];

module.exports = stylistData;
