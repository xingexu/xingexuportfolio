import SocialLinks from "./SocialLinks";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <span className="site-footer-copyright">© {year} Xinge Xu</span>
        <SocialLinks />
      </div>
    </footer>
  );
}
