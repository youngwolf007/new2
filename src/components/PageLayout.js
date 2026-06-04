import React from "react"; 
import Header from "./Header/Header"; 
import { ScrollTop } from "primereact/scrolltop";
import Footer from "./Footer/Footer";
import { Outlet } from "react-router-dom";

const PageLayout = () => { 

 

 

  return (
    <>
      <Header />
      <main className=" my-3">
        <div className="container-fluid">
          {/* <BreadCrumb model={menuList} home={home} /> */}
          <Outlet />
        </div>
      </main>
      <Footer />
      <ScrollTop
        target="parent"
        threshold={100}
        className="border-round bg-primary"
        icon="pi pi-arrow-up text-base"
      />
    </>
  );
};

export default PageLayout;
