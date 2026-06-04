import $ from "jquery";

export const ScriptFun = () => {
  /* for name */
  let colorH = Math.floor(Math.random() * 359),
    colorS = Math.floor(Math.random() * 40) + 60,
    colorL = Math.floor(Math.random() * 15) + 7; // dark colors to adjust
  var firstName = $(".fName").text();
  var lastName = $(".lName").text();
  var intials = $(".fName").text().charAt(0) + $(".lName").text().charAt(0);
  var profileImage = $(".profileImage").text(intials);
  /* for random color */
  // var hex = Math.floor(Math.random() * 0xffffff);
  // var a = "#" + ("000000" + hex.toString(16)).substr(-6);
  $(".profileImage").css(
    "background",
    `hsl(${colorH}, ${colorS}%, ${colorL}%)`
  );
};

export const MenuSidebar = () => {
  // Simulate a load event
  const toggleBtn = document.querySelector(".navbar-toggler");
  const navbarNav = document.querySelector(".navbar-nav-sub");
  const navCloseBtn = document.querySelector(".btn-nav-close");
  toggleBtn.addEventListener("click", () => {
    navbarNav.classList.toggle("active");
  });
  navCloseBtn.addEventListener("click", () => {
    navbarNav.classList.remove("active");
  });
};

export const slideRight = () => {
  $(".show").click(function () {
    $(".slideout").addClass("on");
  });

  $(".hide").click(function () {
    $(".slideout").removeClass("on");
  });
};
