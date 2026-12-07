// Full-screen video player popup. Clicking anywhere outside the player closes it.
export default function VideoPopup({ open, src, onClose, width = "560", height = "315", title = "YouTube video player" }) {
  return (
    <div id="videoPopup" className="video-popup" style={open ? { display: "flex" } : undefined} onClick={onClose}>
      <div className="video-container">
        <iframe
          id="popupVideo"
          width={width}
          height={height}
          src={src}
          title={title}
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share;"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        ></iframe>
      </div>
    </div>
  );
}
