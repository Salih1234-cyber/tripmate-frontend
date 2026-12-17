// Empty pages so routing works. Teammates replace these with real pages
// (move each into its own file when you implement it).
const Stub = ({ title, owner }) => (
  <div className="container section">
    <h1>{title}</h1>
    <p className="muted">Coming soon ({owner}).</p>
  </div>
);

export const Trips = () => <Stub title="Curated trips" owner="Salih" />;
export const TripPlanner = () => <Stub title="Trip planner" owner="Salih" />;
export const MyTrips = () => <Stub title="My trips" owner="Salih" />;
export const Favorites = () => <Stub title="Favorites" owner="Abdallah / Ibrahim" />;
export const Profile = () => <Stub title="Profile" owner="Abdallah / Ibrahim" />;
export const AdminDashboard = () => <Stub title="Admin dashboard" owner="Abdallah" />;
