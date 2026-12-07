import { useState } from "react";

// The little "Added to wishlist" message that fades out after 2 seconds
export default function useWishlistMessage() {
  const [message, setMessage] = useState({ text: "", style: undefined });

  function showMessage(text, color) {
    setMessage({ text, style: { color, opacity: "1" } });
    setTimeout(() => {
      setMessage((m) => ({ ...m, style: { ...m.style, opacity: "0" } }));
    }, 2000);
  }

  return [message, showMessage];
}
