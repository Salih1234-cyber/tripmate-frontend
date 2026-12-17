import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import StarRating from "../components/StarRating.jsx";
import MapView from "../components/MapView.jsx";
import WeatherWidget from "../components/WeatherWidget.jsx";
import ReviewForm from "../components/ReviewForm.jsx";
import { getAttraction, getReviews } from "../api/attractions.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AttractionDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [attraction, setAttraction] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setAttraction(null);
    setError("");
    Promise.all([getAttraction(id), getReviews(id)])
      .then(([a, r]) => {
        setAttraction(a);
        setReviews(r);
      })
      .catch(() => setError("This attraction could not be found."));
  }, [id]);

  // Guests are sent to log in, then come back here.
  const requireLogin = (action) => {
    if (!user) return navigate("/login", { state: { from: `/attractions/${id}` } });
    action();
  };

  // TODO (Salih/Abdallah): connect to the trip planner and favorites endpoints.
  const addToTrip = () => requireLogin(() => setNotice("Added to your trip."));
  const save = () => requireLogin(() => setNotice("Saved to favorites."));

  if (error) {
    return (
      <div className="container section">
        <p className="form-error">{error}</p>
        <Link to="/explore">Back to Explore</Link>
      </div>
    );
  }
  if (!attraction) return <div className="container section"><p className="muted">Loading...</p></div>;

  const { name, city, category, description, openingHours, ticketPrice, avgRating, location, images } = attraction;

  return (
    <div className="container section details">
      <Link to="/explore" className="back">Back to Explore</Link>

      {images?.[0]
        ? <img className="details__img" src={images[0]} alt={name} />
        : <div className="details__img details__img--empty" aria-hidden="true">{name[0]}</div>}

      <div className="details__head">
        <div>
          <h1>{name}</h1>
          <p className="muted">{city} - {category}</p>
          <p><StarRating value={avgRating} /> {avgRating.toFixed(1)} ({reviews.length} reviews)</p>
        </div>
        <div className="details__actions">
          <button className="btn" onClick={addToTrip}>Add to trip</button>
          <button className="btn btn--ghost" onClick={save}>Save</button>
        </div>
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}

      <div className="details__grid">
        <div>
          <p>{description}</p>
          <dl className="facts">
            <dt>Opening hours</dt><dd>{openingHours}</dd>
            <dt>Ticket price</dt><dd>{ticketPrice === 0 ? "Free" : `$${ticketPrice}`}</dd>
          </dl>
          <WeatherWidget lat={location.lat} lng={location.lng} />
        </div>
        <MapView markers={[{ id, name, lat: location.lat, lng: location.lng }]} height={300} />
      </div>

      <section className="reviews">
        <h2>Reviews ({reviews.length})</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet. Be the first to write one.</p>}
        {reviews.map((r) => (
          <article key={r._id} className="review">
            <strong>{r.user?.name}</strong> <StarRating value={r.rating} size={14} />
            <p>{r.comment}</p>
          </article>
        ))}

        {user ? (
          <ReviewForm attractionId={id} onCreated={(r) => setReviews([r, ...reviews])} />
        ) : (
          <p><Link to="/login" state={{ from: `/attractions/${id}` }}>Log in</Link> to write a review.</p>
        )}
      </section>
    </div>
  );
}
