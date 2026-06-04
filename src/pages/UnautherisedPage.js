import React from "react";

const UnautherisedPage = () => {

  return (
    // <>
    //   <div className="container">
    //     <div className="row">
    //       <div className="col-md-6 mx-auto mt-5">
    //         <div className="card border">
    //           <div className="card-body">
    //             <div className="">
    //               <label>
    //                 <h3>You are Unautherised User!</h3>
    //               </label>
    //             </div>
    //             {/* <button
    //               className="btn btn-primary"
    //               style={{ margin: "20px" }}
    //               onClick={()=>console.log("subh hogai mamu")}
    //             >
    //                 Sign Up
    //             </button> */}
    //           </div>
    //         </div>
    //       </div>
    //     </div>
    //   </div>


    // </>
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 text-gray-800 p-6">
      <div className="text-center">
        <h1 className="text-7xl font-bold mb-4">401</h1>
        <h2 className="text-2xl font-semibold mb-2">Unautherised</h2>
        <p className="text-md text-gray-600 mb-6">
          Access denied! You do not have permission to access this resource.
        </p>
        {/* <Button onClick={() => navigate('/')} className="px-6 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow">
          Go Home
        </Button> */}
      </div>
    </div>
  );
};
export default UnautherisedPage;
