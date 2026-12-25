/* ============================================================
   TEAM ROSTER - real data for CoC team members.
   ============================================================ */

import AvanishImg from "../assets/Avanish.jpg";
import NihiraImg from "../assets/Nihira.jpg";
import KavishImg from "../assets/Kavish.jpg";
import BiancaImg from "../assets/Bianca.jpg";
import AndersenImg from "../assets/andersen.jpg";
import AryanImg from "../assets/Aryan.jpg";
import VaishnaviImg from "../assets/vaishnavi.jpeg";
import AwwabImg from "../assets/Awwab.png";
import PratyushImg from "../assets/pratyush.jpg";
import DhirajImg from "../assets/Dhiraj.jpg";
import PratikImg from "../assets/pratik.jpg";
import JinmayImg from "../assets/Jinmay.jpg";
import AnkitaImg from "../assets/ankita.jpeg";
import OjasImg from "../assets/ojas.jpeg";

import PurvashaImg from "../assets/purvasha.jpg";
import ShreyasImg from "../assets/shreyas.jpg";
import RudrakshiImg from "../assets/rudrakshi.jpg";
import AnushreeImg from "../assets/anushree.jpg";
import SudikshaImg from "../assets/sudiksha.jpg";
import AayushImg from "../assets/aayush.jpg";
import NathanImg from "../assets/nathan.jpg";
import TanushImg from "../assets/tanush.jpg";
import AkshatImg from "../assets/akshat.jpg";
import SarangImg from "../assets/sarang.jpg";
import MohammedImg from "../assets/mohammed.jpg";
import MuditImg from "../assets/mudit.jpg";
import UtsavImg from "../assets/utsav.jpg";
import DakshayaniImg from "../assets/dakshayani.jpg";
import NeelayImg from "../assets/neelay.jpg";

export interface TeamMember {
  id: string;
  name: string;
  /** designation, set in DM Mono uppercase */
  role: string;
  /** one-liner for the collapsed card */
  tagline: string;
  /** fuller 2–3 sentence bio for the expanded view */
  bio: string;
  photo: string;
  /** optional: the icon is hidden when a link is not set */
  github?: string;
  linkedin?: string;
}

export const COUNCIL: TeamMember[] = [
  {
    id: "avanish-salunke",
    name: "Avanish Salunke",
    role: "General Secretary",
    tagline: "Building the next chapter of CoC as never before.",
    bio: "General Secretary of Community of Coders, helping drive its operations, coordination, and community initiatives. An open-source enthusiast who knows the way around it and likes to lead it.",
    photo: AvanishImg,
    github: "https://github.com/AvanishSalunke",
    linkedin: "https://linkedin.com/in/avanishsalunke",
  },
  {
    id: "nihira-neralwar",
    name: "Nihira Neralwar",
    role: "General Secretary",
    tagline: "Turning ideas into action.",
    bio: "General Secretary of Community of Coders, focused on enabling collaboration and ensuring the community continues to grow and thrive.",
    photo: NihiraImg,
    github: "https://github.com/nihira20",
    linkedin: "https://www.linkedin.com/in/nihira-neralwar-307538337/",
  },
  {
    id: "bianca-sawant",
    name: "Bianca Sawant",
    role: "AIDSET / BRAIN Secretary",
    tagline: "Empowering students through AI.",
    bio: "General Secretary of AIDSET, working to build impactful learning experiences and foster innovation in AI.",
    photo: BiancaImg,
    github: "https://github.com/star-lord1234",
    linkedin: "https://linkedin.com/in/bianca-sawant-ba7963308",
  },
  {
    id: "kavish-nasta",
    name: "Kavish Nasta",
    role: "AIDSET / BRAIN Secretary",
    tagline: "Leading innovation through AI and technology.",
    bio: "General Secretary of AIDSET, driving initiatives, workshops, and projects that explore the future of artificial intelligence.",
    photo: KavishImg,
    github: "https://github.com/kavishnasta",
    linkedin: "https://www.linkedin.com/in/kavish-nasta-4772a1218/",
  },
  {
    id: "awwab-wadekar",
    name: "Awwab Wadekar",
    role: "CP Head",
    tagline: "Growing the competitive programming culture.",
    bio: "Leads the Competitive Programming wing, organizing contests, practice sessions, and coding challenges for the community. Also handles the co-curricular course for the first years.",
    photo: AwwabImg,
    github: "https://github.com/Once-1296",
    linkedin: "https://www.linkedin.com/in/awwab-wadekar-a42a65330/",
  },
  {
    id: "andersen-dsa",
    name: "Andersen Dsa",
    role: "Open Source Head",
    tagline: "Championing open source collaboration.",
    bio: "Open Source Head at Community of Coders, leading open-source initiatives, guiding people towards GSoC and LFX, and making meaningful contributions.",
    photo: AndersenImg,
    github: "https://github.com/andersendsa",
    linkedin: "https://www.linkedin.com/in/andersen-dsa-800ba0294/",
  },
  {
    id: "aryan-daga",
    name: "Aryan Daga",
    role: "Project X Head",
    tagline: "Exclusive mentorship program",
    bio: "Co-head of Project X, leading the exclusive wing of Community of Coders and driving awesome projects across the community.",
    photo: AryanImg,
    github: "https://github.com/dagaaryan011",
    linkedin: "https://www.linkedin.com/in/aryan-daga-288542324/",
  },
  {
    id: "vaishnavi-sanap",
    name: "Vaishnavi Sanap",
    role: "Project X Head",
    tagline: "Exclusive mentorship program",
    bio: "Co-head of Project X, leading the exclusive wing of Community of Coders and driving awesome projects across the community.",
    photo: VaishnaviImg,
    github: "https://github.com/shnavii11",
    linkedin: "https://www.linkedin.com/in/vaishnavi-sanap/",
  },
  {
    id: "sarang-meshte",
    name: "Sarang Meshte",
    role: "ETH Head",
    tagline: "Building the future on-chain.",
    bio: "ETH Head at Community of Coders and AIDSET, leading blockchain and Ethereum initiatives, bootcamps, and events across the community.",
    photo: SarangImg,
    github: "https://github.com/sarang80040",
    linkedin: "https://www.linkedin.com/in/sarang-meshte",
  },
  {
    id: "akshat-chauhan",
    name: "Akshat Chauhan",
    role: "Cyber Head",
    tagline: "Securing the community, one exploit at a time.",
    bio: "Cyber Head at Community of Coders and AIDSET, leading cybersecurity initiatives, CTFs, and workshops that build security skills across the community.",
    photo: AkshatImg,
    github: "https://github.com/akshat280706",
    linkedin: "https://www.linkedin.com/in/akshat-chauhan2807/",
  },
  {
    id: "jinmay-jhaveri",
    name: "Jinmay Jhaveri",
    role: "Treasurer",
    tagline: "Keeping every initiative sustainable.",
    bio: "Treasurer of CoC, managing finances, sponsorship allocations, and ensuring smooth execution of council activities. Also a cool dev.",
    photo: JinmayImg,
    github: "https://github.com/Borrus-sudo",
    linkedin: "https://www.linkedin.com/in/jinmay-jhaveri",
  },
  {
    id: "pratyush-rao",
    name: "Pratyush Rao",
    role: "Dev Head",
    tagline: "Building products, not just projects.",
    bio: "Heads the Development wing, mentoring developers and leading technical initiatives across CoC.",
    photo: PratyushImg,
    github: "https://github.com/PratyushRao",
    linkedin: "https://www.linkedin.com/in/pratyushrao06/",
  },
  {
    id: "ankita-sagar",
    name: "Ankita Sagar",
    role: "Design Head",
    tagline: "Crafting the visual identity of CoC.",
    bio: "Leads the Design team, ensuring every event, campaign, and project reflects a strong and cohesive brand.",
    photo: AnkitaImg,
    github: "https://github.com/Sagarankita",
    linkedin: "https://www.linkedin.com/in/ankitasagar/",
  },
  {
    id: "mudit-bengani",
    name: "Mudit Bengani",
    role: "AIDSET Tech Head",
    tagline: "Building the tech behind AI at VJTI.",
    bio: "Tech Head at AIDSET, driving the technical work behind its workshops, projects, and initiatives.",
    photo: MuditImg,
    github: "https://github.com/Froglodyte",
    linkedin: "https://www.linkedin.com/in/mudit-bengani-0b0610322/",
  },
  {
    id: "ojas-alai",
    name: "Ojas Alai",
    role: "Sponsorship Head",
    tagline: "Building partnerships that create opportunities.",
    bio: "Co-head of Sponsorships, connecting CoC with industry partners and enabling larger opportunities for members.",
    photo: OjasImg,
    github: "https://github.com/ojasalai27",
    linkedin: "https://www.linkedin.com/in/ojasalai/",
  },
  {
    id: "utsav-ojha",
    name: "Utsav Ojha",
    role: "AIDSET Marketing Head",
    tagline: "Getting AIDSET's story out there.",
    bio: "Marketing Head at AIDSET, leading outreach, promotion, and storytelling for its initiatives and events.",
    photo: UtsavImg,
    github: "https://github.com/ajatshatru01",
    linkedin: "https://www.linkedin.com/in/utsav-ojha-456217358/",
  },
  {
    id: "dhiraj-shirse",
    name: "Dhiraj Shirse",
    role: "PR Head",
    tagline: "Amplifying the voice of CoC.",
    bio: "Co-head of Public Relations, leading outreach, engagement, and communication across the community.",
    photo: DhirajImg,
    github: "https://github.com/Dhiraj201226",
    linkedin: "https://linkedin.com/in/dhiraj-shirse-645445328/",
  },
  {
    id: "pratik-shewale",
    name: "Pratik Shewale",
    role: "PR Head",
    tagline: "Connecting CoC with the campus.",
    bio: "Co-head of Public Relations, working on community engagement, branding, and communication initiatives.",
    photo: PratikImg,
    github: "https://github.com/PratikShewale21",
    linkedin: "https://www.linkedin.com/in/pratik-shewale-829194338",
  },
];

export const TY_CORE: TeamMember[] = [
  {
    id: "dakshayani-borade",
    name: "Dakshayani Borade",
    role: "TY CORE",
    tagline: "Helping build the CoC like never before.",
    bio: "Third Year Core member at Community of Coders. Also Secretary of the Google Developer Student Club, TEDx VJTI and Digital VJTI.",
    photo: DakshayaniImg,
    github: "https://github.com/Cheriex777",
    linkedin: "https://www.linkedin.com/in/dakshayani-borade-176702313/",
  },
  {
    id: "neelay-joshi",
    name: "Neelay Joshi",
    role: "TY CORE",
    tagline: "Code with Purpose. Create with Impact.",
    bio: "Third Year Core member at Community of Coders. Also Secretary of the Google Developer Student Club, TEDx VJTI and Digital VJTI.",
    photo: NeelayImg,
    github: "https://github.com/crazy-coder-neel",
    linkedin: "https://www.linkedin.com/in/joshi-neelay7",
  },
  {
    id: "aayush-pandey",
    name: "Aayush Pandey",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: AayushImg,
    github: "https://github.com/aayushpandeyv2vedtech",
    linkedin: "https://www.linkedin.com/in/aayush-arun-pandey/",
  },
  {
    id: "purvasha-singh",
    name: "Purvasha Singh",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: PurvashaImg,
    github: "https://github.com/purrvax",
    linkedin: "https://www.linkedin.com/in/purvasha-singh-941079333/",
  },
  {
    id: "shreyas-kulkarni",
    name: "Shreyas Kulkarni",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: ShreyasImg,
    github: "https://github.com/shreydudie",
    linkedin: "https://www.linkedin.com/in/shreyas-kulkarni-a1a085334/",
  },
  {
    id: "rudrakshi",
    name: "Rudrakshi Chincholkar",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: RudrakshiImg,
    github: "https://github.com/RudrakshiChincholkar",
    linkedin: "https://www.linkedin.com/in/rudrakshi-c/",
  },
  {
    id: "anushree",
    name: "Anushree Upasham",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders and General Secretary of the cultural vertical, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: AnushreeImg,
    github: "https://github.com/annuuxoxo",
    linkedin: "https://www.linkedin.com/in/anushree-upasham/",
  },
  {
    id: "sudiksha",
    name: "Sudiksha Kadam",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: SudikshaImg,
    github: "https://github.com/sudigit",
    linkedin: "https://www.linkedin.com/in/sudiksha-kadam/",
  },
  {
    id: "nathan-dsouza",
    name: "Nathan Dsouza",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: NathanImg,
    github: "https://github.com/AsparkArcane",
    linkedin: "https://www.linkedin.com/in/nathan-j-dsouza",
  },
  {
    id: "tanush-lokhande",
    name: "Tanush Lokhande",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders and General Secretary of the technical vertical, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: TanushImg,
    github: "https://github.com/tanushlokhande23",
    linkedin: "https://www.linkedin.com/in/tanush-lokhande-allmyt/",
  },
  {
    id: "mohammed-hedayati",
    name: "Mohammed Hedayati",
    role: "TY CORE",
    tagline: "Helping our community learn, build, and grow together.",
    bio: "Third Year Core member at Community of Coders, dedicated to supporting club initiatives, mentoring peers, and helping our developer community grow stronger together.",
    photo: MohammedImg,
    github: "https://github.com/MohdHedayati",
    linkedin: "https://www.linkedin.com/in/mohammed-hedayati/",
  },
];

export const TEAM: TeamMember[] = [...COUNCIL, ...TY_CORE];
