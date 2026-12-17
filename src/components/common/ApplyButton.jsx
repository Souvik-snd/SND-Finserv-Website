
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import ComingSoonModal from "../Modals/ComingSoonModal";

export default function ApplyButton({
  href,
  label = "Apply now",
  className = "",
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className={`button button-gold ${className}`}
      >
        {label}
        <ArrowUpRight size={17} aria-hidden="true" />
      </button>

      <ComingSoonModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
      />
    </>
  );
}
