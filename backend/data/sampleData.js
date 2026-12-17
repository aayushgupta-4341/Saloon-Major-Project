const services = [
  {
    name: "Hair Cut",
    description: "Professional haircut and styling",
    price: 300,
    duration: 30,
    category: "Hair",
  },
  {
    name: "Hair Coloring",
    description: "Professional hair coloring",
    price: 1500,
    duration: 90,
    category: "Hair",
  },
  {
    name: "Facial",
    description: "Skin cleansing and facial treatment",
    price: 800,
    duration: 60,
    category: "Skin",
  },
  {
    name: "Bridal Makeup",
    description: "Professional bridal makeup",
    price: 5000,
    duration: 120,
    category: "Makeup",
  },
];

const stylists = [
  {
    name: "Priya",
    profileImage: "",
    experience: 5,
    specialization: ["Hair Styling", "Hair Coloring"],
    rating: 4.8,
    bio: "Experienced hair stylist.",
    workPhotos: [],
    certificates: [],
  },
  {
    name: "Divya",
    profileImage: "",
    experience: 4,
    specialization: ["Facial", "Skin Care"],
    rating: 4.7,
    bio: "Professional skin care specialist.",
    workPhotos: [],
    certificates: [],
  },
  {
    name: "Anitha",
    profileImage: "",
    experience: 6,
    specialization: ["Bridal Makeup", "Makeup"],
    rating: 4.9,
    bio: "Expert bridal makeup artist.",
    workPhotos: [],
    certificates: [],
  },
];

module.exports = { services, stylists };
