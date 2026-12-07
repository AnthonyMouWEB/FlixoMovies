export function getWishlist() {
  return JSON.parse(localStorage.getItem("wishlist")) || [];
}

export function saveWishlist(wishlist) {
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
}

// Adds an item; returns false if it was already there
export function addToWishlist(item) {
  const wishlist = getWishlist();
  if (wishlist.some((w) => w.id === item.id)) return false;
  wishlist.push(item);
  saveWishlist(wishlist);
  return true;
}
