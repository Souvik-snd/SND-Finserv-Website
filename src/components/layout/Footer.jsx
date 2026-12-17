import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Phone, Mail, MoveUpRight } from "lucide-react";
import { site } from "../../config/site";
import { products } from "../../data/products";

const offices = [
  {
    name: "Sodepur / Panihati Office",
    address:
      "107, M.B. Road, Darpansila Apartment, 1st Floor, Flat No. 1/B, Panihati, Kolkata – 700114, West Bengal, India",
    mapUrl: site.mapUrl,
    status: "Current office",
  },
  {
    name: "Salt Lake Office",
    address:
      "Room No. 1410, 14th Floor, EP Block, EP-Y1, Sector V, Bidhannagar, Kolkata, West Bengal 700091, India",
    mapUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(
        "ARCH SQUARE X2, EP Block, EP-Y1, Sector V, Bidhannagar, Kolkata, West Bengal 700091, India",
      ),
    status: "Salt Lake location",
  },
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-brand-col">
          <Link to="/" className="brand footer-brand">
            <img src="/images/logo.png" alt="SND FINSERV" style={{borderRadius:100}}/>
            <span>
              <strong>
                SND <b>FINSERV</b>
              </strong>
              <small>A Brand Of Snd Credassure Pvt Ltd</small>
            </span>
          </Link>
          <p>
            Thoughtful financial guidance. Trusted lending connections. A
            clearer way forward for individuals and businesses.
          </p>
          <a href={site.phoneHref} className="footer-call">
            <Phone size={16} />
            {site.phone}
            <ArrowUpRight size={15} />
          </a>
          <a className="footer-email" href={`mailto:${site.email}`}>
            <Mail size={15} />
            {site.email}
          </a>
        </div>

        <div className="footer-link-column">
          <h4>Explore</h4>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact us</Link>
          <Link to="/privacy-policy">Privacy policy</Link>
          <Link to="/terms">Terms &amp; conditions</Link>
        </div>

        <div className="footer-link-column">
          <h4>Loan solutions</h4>
          {products.map((product) => (
            <Link key={product.slug} to={`/loans/${product.slug}`}>
              {product.name}
              <MoveUpRight size={13} />
            </Link>
          ))}
        </div>

        <div className="footer-offices">
          <h4>Our offices</h4>
          {offices.map((office) => (
            <section className="footer-office" key={office.name}>
              <div className="footer-office-heading">
                <MapPin size={16} />
                <h5>{office.name}</h5>
              </div>
              <p>{office.address}</p>
              <a href={office.mapUrl} target="_blank" rel="noopener noreferrer">
                Get directions <ArrowUpRight size={14} />
              </a>
            </section>
          ))}
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} SND FINSERV. All rights reserved.
        </span>
        <span>A brand of {site.parent}</span>
        <span className="footer-note">
          Loan decisions remain with the respective lending institution.
        </span>
      </div>
    </footer>
  );
}
