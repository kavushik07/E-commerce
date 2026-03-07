import { useEffect, useMemo, useState } from "react";

import AuthRequiredCard from "../components/AuthRequiredCard";
import { EmptyState, ErrorState, LoadingState } from "../components/SectionState";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

const EMPTY_ADDRESS = {
  label: "Home",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "USA",
  is_default: false,
};

export default function AccountPage({ navigate }) {
  const { user, isAuthenticated, updateProfile, refreshMe, authLoading } = useAuth();
  const { addresses, refreshAddresses, addAddress, editAddress, removeAddress } = useStore();

  const [profileForm, setProfileForm] = useState({ full_name: "", phone: "" });
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        setLoading(true);
        setError("");
        await Promise.all([refreshMe(), refreshAddresses()]);
      } catch (loadError) {
        setError(loadError.message || "Failed to load account data");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isAuthenticated, refreshAddresses, refreshMe]);

  useEffect(() => {
    setProfileForm({
      full_name: user?.full_name || "",
      phone: user?.phone || "",
    });
  }, [user]);

  const sortedAddresses = useMemo(
    () => [...addresses].sort((a, b) => Number(b.is_default) - Number(a.is_default) || b.id - a.id),
    [addresses]
  );

  const saveProfile = async (event) => {
    event.preventDefault();
    try {
      setStatus("");
      await updateProfile(profileForm);
      setStatus("Profile updated");
    } catch (saveError) {
      setStatus(saveError.message || "Profile update failed");
    }
  };

  const submitAddress = async (event) => {
    event.preventDefault();
    try {
      setStatus("");

      if (editingAddressId) {
        await editAddress(editingAddressId, addressForm);
        setStatus("Address updated");
      } else {
        await addAddress(addressForm);
        setStatus("Address added");
      }

      setEditingAddressId(null);
      setAddressForm(EMPTY_ADDRESS);
    } catch (saveError) {
      setStatus(saveError.message || "Address operation failed");
    }
  };

  const startEditAddress = (address) => {
    setEditingAddressId(address.id);
    setAddressForm({
      label: address.label,
      line1: address.line1,
      line2: address.line2 || "",
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      country: address.country,
      is_default: address.is_default,
    });
  };

  const removeOneAddress = async (addressId) => {
    try {
      setStatus("");
      await removeAddress(addressId);
      setStatus("Address removed");
      if (editingAddressId === addressId) {
        setEditingAddressId(null);
        setAddressForm(EMPTY_ADDRESS);
      }
    } catch (removeError) {
      setStatus(removeError.message || "Could not remove address");
    }
  };

  if (!isAuthenticated) {
    return <AuthRequiredCard navigate={navigate} message="Login to manage your account and addresses." />;
  }

  if (loading || authLoading) {
    return <LoadingState text="Loading account..." />;
  }

  return (
    <div className="page-stack">
      <section className="card account-page">
        <header>
          <h1>My Account</h1>
          <div className="account-shortcuts">
            <button type="button" onClick={() => navigate("/orders")}>Orders</button>
            <button type="button" onClick={() => navigate("/wishlist")}>Wishlist</button>
            <button type="button" onClick={() => navigate("/cart")}>Cart</button>
          </div>
        </header>

        {error ? <ErrorState text={error} /> : null}
        {status ? <p className="action-status">{status}</p> : null}

        <div className="account-grid">
          <article className="profile-block">
            <h2>Profile</h2>
            <p>Email: {user?.email}</p>
            <form onSubmit={saveProfile}>
              <label htmlFor="full_name">Full Name</label>
              <input
                id="full_name"
                type="text"
                value={profileForm.full_name}
                onChange={(event) => setProfileForm((state) => ({ ...state, full_name: event.target.value }))}
              />

              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                type="text"
                value={profileForm.phone}
                onChange={(event) => setProfileForm((state) => ({ ...state, phone: event.target.value }))}
              />

              <button type="submit">Update Profile</button>
            </form>
          </article>

          <article className="addresses-block">
            <h2>{editingAddressId ? "Edit Address" : "Add Address"}</h2>
            <form onSubmit={submitAddress}>
              <label htmlFor="label">Label</label>
              <input
                id="label"
                type="text"
                value={addressForm.label}
                onChange={(event) => setAddressForm((state) => ({ ...state, label: event.target.value }))}
                required
              />

              <label htmlFor="line1">Address Line 1</label>
              <input
                id="line1"
                type="text"
                value={addressForm.line1}
                onChange={(event) => setAddressForm((state) => ({ ...state, line1: event.target.value }))}
                required
              />

              <label htmlFor="line2">Address Line 2</label>
              <input
                id="line2"
                type="text"
                value={addressForm.line2}
                onChange={(event) => setAddressForm((state) => ({ ...state, line2: event.target.value }))}
              />

              <div className="two-col">
                <label htmlFor="city">
                  City
                  <input
                    id="city"
                    type="text"
                    value={addressForm.city}
                    onChange={(event) => setAddressForm((state) => ({ ...state, city: event.target.value }))}
                    required
                  />
                </label>
                <label htmlFor="state">
                  State
                  <input
                    id="state"
                    type="text"
                    value={addressForm.state}
                    onChange={(event) => setAddressForm((state) => ({ ...state, state: event.target.value }))}
                    required
                  />
                </label>
              </div>

              <div className="two-col">
                <label htmlFor="postal_code">
                  Postal Code
                  <input
                    id="postal_code"
                    type="text"
                    value={addressForm.postal_code}
                    onChange={(event) => setAddressForm((state) => ({ ...state, postal_code: event.target.value }))}
                    required
                  />
                </label>
                <label htmlFor="country">
                  Country
                  <input
                    id="country"
                    type="text"
                    value={addressForm.country}
                    onChange={(event) => setAddressForm((state) => ({ ...state, country: event.target.value }))}
                    required
                  />
                </label>
              </div>

              <label className="checkbox-row" htmlFor="is_default">
                <input
                  id="is_default"
                  type="checkbox"
                  checked={addressForm.is_default}
                  onChange={(event) => setAddressForm((state) => ({ ...state, is_default: event.target.checked }))}
                />
                Set as default address
              </label>

              <div className="address-form-actions">
                <button type="submit">{editingAddressId ? "Save Address" : "Add Address"}</button>
                {editingAddressId ? (
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => {
                      setEditingAddressId(null);
                      setAddressForm(EMPTY_ADDRESS);
                    }}
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>

            <div className="address-list">
              <h3>Saved Addresses</h3>
              {sortedAddresses.length === 0 ? <EmptyState text="No saved addresses yet." /> : null}
              {sortedAddresses.map((address) => (
                <article key={address.id}>
                  <h4>
                    {address.label} {address.is_default ? "(Default)" : ""}
                  </h4>
                  <p>
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                  </p>
                  <p>
                    {address.city}, {address.state} {address.postal_code}
                  </p>
                  <p>{address.country}</p>
                  <div>
                    <button type="button" onClick={() => startEditAddress(address)}>Edit</button>
                    <button type="button" className="danger" onClick={() => removeOneAddress(address.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
