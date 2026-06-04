import React from "react";

const HighlightedQualifications = ({ qualifications = "" }) => {
    // List of premium colleges with variations
    const premiumColleges = [
      "Mumbai University",
      "IIT",
      "NIT",
      "Indian institute of technology",
      "National institute of technology",
      "Thapar university",
      "IIM",
      "Indian institute of management"
    ];
  
    // Helper function to escape special regex characters in college names
    const escapeRegExp = (string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };
  
    // Create a regex pattern that matches any premium college (case-insensitive)
    // Using word boundaries \b to prevent partial matches

    
    const pattern = new RegExp(`\\b(${premiumColleges.map(escapeRegExp).join("|")})\\b`, "gi");
    
    // Split and match using regex
    const parts = [];
    let lastIndex = 0;
    let match;
    
    // Create a copy of the qualifications for regex processing
    const text = qualifications;
    
    // Use exec to iterate through all matches
    while ((match = pattern.exec(text)) !== null) {
      // Add the text before the match
      if (match.index > lastIndex) {
        parts.push({
          text: text.substring(lastIndex, match.index),
          isPremium: false
        });
      }
      
      // Add the matched premium college
      parts.push({
        text: match[0],
        isPremium: true
      });
      
      lastIndex = match.index + match[0].length;
    }
    
    // Add any remaining text after the last match
    if (lastIndex < text.length) {
      parts.push({
        text: text.substring(lastIndex),
        isPremium: false
      });
    }
  
    return (
      <>
        {parts.map((part, index) => (
          part.isPremium ? (
            <span
              key={index}
              style={{background:'#4B9400',fontWeight:"bold",color:"white",borderRadius:"2px",padding:'2px'}}
              title="Premium Institution"
            >
              {part.text} 
            </span>
          ) : (
            <span key={index}>{part.text}</span>
          )
        ))}
      </>
  );
};
  
  export default HighlightedQualifications;
  