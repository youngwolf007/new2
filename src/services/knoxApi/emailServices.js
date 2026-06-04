
import axios from 'axios';
const sendEmail = async (mailData) => {
  let response
  try {
     response = await axios({
      method: "post",
      url: "https://localhost:7274/api/KnoxApi/SendEmail",
      data: mailData,
      // headers:{
      //   'Content-Type':'mul'
      // },
    });
    console.log("CheckCalling--->",response.data);
    return response.data;
  } catch (error) {
    response = error.response;
    console.error(error);
  }
}
export default {sendEmail};