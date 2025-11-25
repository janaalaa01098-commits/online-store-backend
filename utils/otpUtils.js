const nodemailer = require('nodemailer');
const axios = require('axios');
require('dotenv').config(); // Loads environment variables


const formatPhoneNumber = (phone) => {
  return phone.replace(/^\+/, '').replace(/\s+/g, '').replace(/-/g, '');
};

// Set up email transport
const transporter = nodemailer.createTransport({
  host: "smtp.hostinger.com",
  port: 465,
  secure: true, 
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Function to generate OTP
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// const phone2=201003226502;

// Function to send OTP
const sendOtp = async (email, phone, otp, type) => {
  if (type === "email") {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your OTP Code',
      text: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log('Error sending email OTP:', error);
      } else {
        console.log('Email OTP sent:', info.response);
      }
    });


  } else if (type === "phone") {
    try {

      // const phone=201003226502;

      //   const formattedPhone = phone.startsWith("+") ? phone.slice(1) : phone;
      // console.log("phone2",formattedPhone);

      const formattedPhone = formatPhoneNumber(phone);
      // console.log("الرقم تمام",formattedPhone);

      const response = await axios({
        method: 'POST',
        url: 'https://mywhinlite.p.rapidapi.com/sendmsg',
        headers: {
          'x-rapidapi-key': process.env.RAPIDAPI_KEY,
          'x-rapidapi-host': 'mywhinlite.p.rapidapi.com',
          'Content-Type': 'application/json'
        },
        data: {
          phone_number_or_group_id: formattedPhone,
          is_group: false,
          message: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
        }
      });

      console.log('SMS OTP sent via RapidAPI:', response.data);
    } catch (error) {
      console.error('Error sending SMS OTP via RapidAPI:', error.response?.data || error.message);
    }
  } else {
    console.warn("Invalid type provided. Use 'email' or 'phone'.");
  }
};


module.exports = { sendOtp, generateOtp };


// +201023905933

// 201023905933

// +20 10 23905933

// 20 10 23905933


// else if (type === "phone") {
//   // Use TextFlow API
//   const textflowUrl = "https://textflow.me/api/bulk-sms";
//   const phoneNumbers = [phone.startsWith('+') ? phone : `+${phone}`]; // Ensure it starts with +

//   try {
//     const response = await axios.post(
//       textflowUrl,
//       {
//         phone_numbers: phoneNumbers,
//         text: `Your OTP code is ${otp}. It is valid for 5 minutes.`
//       },
//       {
//         headers: {
//           "Authorization": `Bearer ${process.env.TEXTFLOW_API_KEY}`,
//           "Content-Type": "application/json"
//         }
//       }
//     );

//     console.log('SMS OTP sent via TextFlow:', response.data);
//   } catch (error) {
//     console.error('Error sending SMS OTP via TextFlow:', error.response?.data || error.message);
//   }
// }
// };




// else if (type === "phone") {
//   try {
//     const response = await axios.post('https://textbelt.com/text', {
//       phone: phone,
//       message: `Your OTP code is ${otp}. It is valid for 5 minutes.`,
//       key: process.env.TEXTBELT_API_KEY || 'textbelt', // 'textbelt' is the free key
//     });

//     console.log('SMS OTP sent via TextBelt:', response.data);
//   } catch (error) {
//     console.error('Error sending SMS OTP via TextBelt:', error.response?.data || error.message);
//   }
// }
// };







// else if (type === "phone") {
//   try {
//     const response = await axios({
//       method: 'POST',
//       url: 'https://sms-verify3.p.rapidapi.com/send-numeric-verify',
//       headers: {
//         'x-rapidapi-key': process.env.RAPIDAPI_KEY, // Use environment variable for security
//         'x-rapidapi-host': 'sms-verify3.p.rapidapi.com',
//         'Content-Type': 'application/json'
//       },
//       data: {
//         target: phone, // Ensure this is in international format, e.g., '+447459034784'
//         numeric: otp // Add the OTP to send
//       }
//     });

//     console.log('SMS OTP sent via RapidAPI:', response.data);
//   } catch (error) {
//     console.error('Error sending SMS OTP via RapidAPI:', error.response?.data || error.message);
//   }
// }
// };












// else if (type === "phone") {
//   try {
//     const response = await axios({
//       method: 'GET',
//       url: 'https://getotp-co-send-otps-via-whatsapp-globally-for-free.p.rapidapi.com/api',
//       params: {
//         key: process.env.GETOTP_API_KEY,
//         otp: otp,
//         to: phone // e.g., +447459034784
//       },
//       headers: {
//         'x-rapidapi-key': process.env.WHATSAPP_API_KEY,
//         'x-rapidapi-host': 'getotp-co-send-otps-via-whatsapp-globally-for-free.p.rapidapi.com'
//       }
//     });

//     console.log('WhatsApp OTP sent:', response.data);
//   } catch (error) {
//     console.error('Error sending WhatsApp OTP:', error.response?.data || error.message);
//   }
// }
// };