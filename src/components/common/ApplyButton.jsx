
import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { authStorage } from "../../utils/authStorage";

export default function ApplyButton({
  label = "Apply now",
  className = "",
  slug = "personal-loan",
}) {
  const navigate = useNavigate();

  const handleApply = () => {
    const destination = `/loans/${slug}`;

    // Check temporary localStorage authentication
    const isAuthenticated = authStorage.isAuthenticated();

    if (!isAuthenticated) {
      navigate("/signin", {
        state: {
          from: {
            pathname: destination,
          },
        },
      });

      return;
    }

    navigate(destination);
  };

  return (
    <button
      type="button"
      className={`button button-gold ${className}`}
      onClick={handleApply}
    >
      {label}
      <ArrowUpRight size={17} aria-hidden="true" />
    </button>
  );
}
