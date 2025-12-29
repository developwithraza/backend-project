"use strict";

module.exports.getDateInSlash = (req) => {
    const newDate = new Date(req);
    const getDate = newDate.getDate().toString().padStart(2, "0");
    const getMonth = (newDate.getMonth() + 1).toString().padStart(2, "0");
    const getFullYear = newDate.getFullYear();
    const slashDateFormate = `${getDate}/${getMonth}/${getFullYear}`;
    return slashDateFormate;
}



module.exports.timeInAMPM = (date) => {
    if (!(date instanceof Date) || isNaN(date)) return "Invalid Time";
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    const formattedHours = hours % 12 || 12;
    return `${formattedHours}:${minutes.toString().padStart(2, "0")} ${ampm}`;
};


module.exports.newDateFormateDate = (req, lastHours, resp) => {
    // req = "20/12/1999";
    const data = req.split("/");
    const myDate = new Date();
    myDate.setDate(data[0]);
    myDate.setMonth(data[1] - 1);
    myDate.setFullYear(data[2]);
    if (lastHours) {
        myDate.setHours(23);
        myDate.setMinutes(59);
        myDate.setSeconds(59);
        myDate.setMilliseconds(999);
    } else {
        myDate.setHours(0);
        myDate.setMinutes(0);
        myDate.setSeconds(0);
        myDate.setMilliseconds(0);
    }
    return myDate;
}


module.exports.getTimeDiffInHours = (loginTime, logoutTime) => {
    const parseTime = (timeStr) => {
        const [time, modifier] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);

        if (modifier === 'PM' && hours !== 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;

        return hours * 60 + minutes; // total minutes since midnight
    };

    const loginMinutes = parseTime(loginTime);
    const logoutMinutes = parseTime(logoutTime);

    const diffMinutes = logoutMinutes - loginMinutes;
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    return `${hours}h ${minutes}m`;
}
