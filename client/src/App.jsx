import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Listings from "./pages/Listings";
import CreateListing from "./pages/CreateListing";
import ListingDetails from "./pages/ListingDetails";
import EditListing from "./pages/EditListing";
import MyPickups from "./pages/MyPickups";
import { useAuth } from "./context/AuthContext";

function Home() {
  const { user } = useAuth();
  return (
    <div>
      <h1>RecyLink</h1>
      <p>{user ? `Logged in as ${user.name}` : "Not logged in"}</p>
    </div>
  );
}

function CreateListingPlaceholder() {
  return <h2>Create Listing (coming soon)</h2>;
}

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/listings/:id" element={<ListingDetails />} />
        
        <Route
        path="/listings/:id/edit"
        element={
          <ProtectedRoute>
             <EditListing />
           </ProtectedRoute>
          }
        />
        
        <Route
          path="/listings/new"
          element={
            <ProtectedRoute>
              <CreateListing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-pickups"
          element={
            <ProtectedRoute>
              <MyPickups />
            </ProtectedRoute>
          }
        />  
        
      </Routes>
      
    </>
  );
}

export default App;