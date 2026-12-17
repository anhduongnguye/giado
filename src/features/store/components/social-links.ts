import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { SiZalo } from "react-icons/si";
import {
  type Contacts,
  socialKeys,
  socialLabels,
} from "@/features/store/contact-profile";

const icons = {
  facebook: FaFacebookF,
  twitter: FaTwitter,
  youtube: FaYoutube,
  instagram: FaInstagram,
  zalo: SiZalo,
};

export function storeSocialLinks(contacts?: Partial<Contacts> | null) {
  return socialKeys.flatMap((key) =>
    contacts?.[key]
      ? [{ label: socialLabels[key], href: contacts[key], Icon: icons[key] }]
      : [],
  );
}
