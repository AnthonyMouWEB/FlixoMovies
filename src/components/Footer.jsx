export default function Footer({ text = "Flixo - All Rights Reserved." }) {
  return (
    <footer className="footer" id="footer">
      <h2>Studios</h2> <img src="/Images/Group 27.png" alt="studios" /> <p>{text}</p>
    </footer>
  );
}
