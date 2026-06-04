export const GetRemark = (statusID) => {
  switch (statusID) {
    case "2": //"Profile rejected"
      return "Enter rejection reason";
    case "4": //"Profile reviewed"
      return "Enter review remarks";
    case "5": //"Schedule L1 Interview"
      return "Enter Date & Time slot for the interview";
    case "6": //"Schedule L2 Interview"
      return "Enter Date & Time slot for the interview";
    case "7": //"Schedule L3 Interview"
      return "Enter Date & Time slot for the interview";
    case "8": //"Shortlisted"
      return "Enter Feedback";
    case "9": //"Candidate onboarding"
      return "Enter expected Date of Joining";
    case "10": //"Candidate joined"
      return "Enter Date of Joining";
    case "11": //"Backout"
      return "Enter backout reason";
    default:
      return "Remarks";
  }
};
