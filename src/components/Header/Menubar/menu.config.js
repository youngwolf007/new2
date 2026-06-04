import { Link } from "react-router-dom";

export const iconItemTemplate1 = (item, options) => {
  return (
    <a className={options.className} href={item.to}>
      {item.label}
    </a>
  );
};
export const iconItemTemplate = (item, options) => {
  return (
    <span key={item}>
      {item > 0 && <span>/</span>}
      {item.to ? (
        <Link className={options.className} to={item.to}>
          {item.label}
        </Link>
      ) : (
        <span>{item.label}</span>
      )}
    </span>
  );
};

// export const menu = [
//   {
//     label: "Dashboard",
//     to: "/",
//     template: iconItemTemplate,
//   },
//   {
//     label: "Master",
//     to: "/master",
//     template: iconItemTemplate,
//   },
//   {
//     label: "Requisition",
//     to: "/req",
//     template: iconItemTemplate,
//   },
//   {
//     label: "Profile Master",
//     to: "/profile",
//     template: iconItemTemplate,
//   },
//   {
//     label: "My Task",
//     to: "/mytask",
//     template: iconItemTemplate,
//   },
//   {
//     label: "Candidated",
//     to: "/cand",
//     template: iconItemTemplate,
//   },

// ];

// export const menuBar = (role) => {
//   if (role === 1)
//     return [
//       {
//         label: "Dashboard",
//         to: "/",
//         template: iconItemTemplate,
//       },
//       {
//         label: "Master",
//         to: "/master",
//         template: iconItemTemplate,
//       },
//       {
//         label: "Requisition",
//         to: "/req",
//         template: iconItemTemplate,
//       },
//       {
//         label: "Profile Master",
//         to: "/profile",
//         template: iconItemTemplate,
//       },
//       {
//         label: "My Task",
//         to: "/mytask",
//         template: iconItemTemplate,
//       },
//     ];
// };
