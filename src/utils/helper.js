export function formatDateTime(dateStr, timeStr) {
    console.log("Formatting date and time:", dateStr, timeStr);
  const date = new Date(`${dateStr}T${timeStr}`);


  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0"); 
  const yy = String(date.getFullYear()).slice(-2);
  const formattedDate = `${dd}-${mm}-${yy}`;

  
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12; // convert 0 to 12 for midnight
  const formattedTime = `${hours}:${minutes} ${ampm}`;

  return { formattedDate, formattedTime };
}

