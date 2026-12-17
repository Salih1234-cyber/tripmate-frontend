export const MOCK_TRIPS = [
  {
    _id: "trip-ist-3d",
    title: "3 Days in Istanbul",
    city: "Istanbul",
    isPublic: true,
    days: [
      {
        dayNumber: 1,
        stops: [
          { attractionName: "Hagia Sophia", time: "09:00", note: "Morning visit to beat queues", ticketPrice: 25 },
          { attractionName: "Blue Mosque", time: "11:30", note: "Walk across Sultanahmet Square", ticketPrice: 0 },
          { attractionName: "Grand Bazaar", time: "14:00", note: "Lunch and local shopping", ticketPrice: 10 },
        ],
      },
      {
        dayNumber: 2,
        stops: [
          { attractionName: "Topkapi Palace", time: "09:30", note: "Courtyards and treasury", ticketPrice: 30 },
          { attractionName: "Galata Tower", time: "15:00", note: "Sunset view over Bosphorus", ticketPrice: 25 },
        ],
      },
      {
        dayNumber: 3,
        stops: [
          { attractionName: "Basilica Cistern", time: "10:00", note: "Cool underground walk", ticketPrice: 20 },
          { attractionName: "Karakoy Ferry & Food", time: "13:30", note: "Street food and waterfront", ticketPrice: 15 },
        ],
      },
    ],
  },
  {
    _id: "trip-izmir-2d",
    title: "2 Days in Izmir & Coast",
    city: "Izmir",
    isPublic: true,
    days: [
      {
        dayNumber: 1,
        stops: [
          { attractionName: "Konak Square & Clock Tower", time: "10:00", note: "Morning city walk", ticketPrice: 0 },
          { attractionName: "Kemeralti Bazaar", time: "12:30", note: "Traditional lunch", ticketPrice: 12 },
        ],
      },
      {
        dayNumber: 2,
        stops: [
          { attractionName: "Alsancak Kordon", time: "16:00", note: "Sea breeze and coffee", ticketPrice: 8 },
        ],
      },
    ],
  },
];