function insertProfile () { //jālabo nav korekta - qa..
    Profile.insertMany({
        password: "Zuze123",
        username: ["zannnaaa","0125-0000-0001"], //[username, usernumber]
        fname: "Žanna",
        lname: "Ozola",
        img: [],
        //birthD: Date.now,
        description: "Man garšo banāni un šokolāde.",
    //Contact info
        email: "zana.ozola@gmail.com", // unique: true,
        phone: "26284477",
        location: [],
        language: "LV",
    //Talking sessions
        scheduled: [],
        closed: [],
        payments: [],
    //Mentor
        mentorid: "",
    //Dev
        additionalInfo: [],
        comments: [],
        active: true
    })
}
//insertProfile ()

function insertMentor () {
    Mentor.insertMany({
        password: "",
        username: ["zannnaaa","0125-0000-0001"], //[username, usernumber]
        fname: "Zanna",
        lname: "Ozola",
        img: [],
        birthD: Date.now,
        description: "Youth mentor for over ten years",
    //Contact info
        email: "zana.ozola@gmail.com", // unique: true,
        emailToken: "",
        phone: "26284477",
        location: [],
        language: "LV",
        isVerified: true,
        googleId: "", // for OAuth
        //Sessions
        level: [],
        timeTable: [],
        bookings: [], //[ _id]
        //User
        userid: "",
    //Dev
        additionalInfo: [],
        comments: [],
        active: true
    })
}
//insertMentor ()

//-----------------------------------------------------
//-----------------------------------------------------
//-----------------------------------------------------
// UPDATE 

async function updateDBdocument() {
    const eventsPurchased = ["6782365385fa53084dcfe2c1", "678155003a7cbdd2a721996b", "6782365385fa53084dcfe2c1"];
    const id = "682336f8ed5561d1c6a24f76"
    await Profile.findByIdAndUpdate(id, {
        eventsPurchased,
    })
}
//updateDBdocument()

//or
async function updateDBdocument() {
    const mentorid = "682d86747f74c9a60c293234";
    const id = "682336f8ed5561d1c6a24f76"
    await Profile.findByIdAndUpdate(id, {
        mentorid,
    })
}
//updateDBdocument()

//----------------------------------------
//Create TOPIC
async function createTopic() {
    await Topic.create({
        title: "PERIMENOPAUSE, MENOPAUSE",
        mentorId: []
    });
}
//createTopic()




//----------------------------------------- TIME FORMATING
const date = new Date(dateTime);
const formattedDate = date.toLocaleDateString(undefined, {day: '2-digit', month: '2-digit', year: 'numeric'});
const formattedTime = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

//-------------------------------------------Modal - Alert
<div id="modal-alert" class="<%= modalAlert.class %>">
    <div class="modal-box-flex green">
        <p class="textBlueTitle margin-b-20">modalAlert.title</p>
        <p class="textDark-j margin-b-20">modalAlert.text</p>
        <button class="bt-blue-trans bt-round w160px" onclick="modalClose('modal-alert')">Ok</button>
    </div>
</div>

/* <% timeTable.forEach(dateTime => { 
    console.log(dateTime)
    const date = new Date(dateTime);
    const formattedDate = date.toLocaleDateString(undefined, {day: '2-digit', month: '2-digit', year: 'numeric'});
    const formattedTime = date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone});
    console.log(formattedTime)
%>
    <div class="line-blue"></div>
    <div class="list-item">
        <div class="list-item-33"><p class="textDark"><%= formattedDate %></p></div>
        <div class="list-item-33"><p class="textDark-j"><%= formattedTime %></p></div>
        <div class="list-item-33">
            <form action="/en/mentor/available-schedule-delete/<%= dateTime %>" method="post" style="display: inline;">
                <button type="submit" style="background: none; border: none; cursor: pointer; padding: 0;">
                    <svg xmlns="http://www.w3.org/2000/svg" class="icon-settting" viewBox="0 -960 960 960"><path d="<%= bin %>"/></svg>
                </button>
            </form>
        </div>
    </div>
<% }) %>  */


/* <% timeTable.forEach(localdatetime => { %>
    <div class="line-blue"></div>
    <div class="list-item">
        <div class="list-item-33"><p class="textDark"><%= localdatetime.localDate %></p></div>
        <div class="list-item-33"><p class="textDark-j"><%= localdatetime.localTime %></p></div>
        <div class="list-item-33">
            <form action="/en/mentor/available-schedule-delete/<%= localdatetime.original %>" method="post" style="display: inline;">
                <button type="submit" style="background: none; border: none; cursor: pointer; padding: 0;">
                    <svg xmlns="http://www.w3.org/2000/svg" class="icon-settting" viewBox="0 -960 960 960"><path d="<%= bin %>"/></svg>
                </button>
            </form>
        </div>
    </div>
<% }) %> */ 

//Mainīt laiku script tagā zem ejs nevis routerī
document.querySelectorAll('.time-display').forEach(el => {
    const utcTime = el.getAttribute('data-utc');
    const date = new Date(utcTime);
  
    const formattedTime = date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true, // or false
    });
  
    const formattedDate = date.toLocaleDateString(undefined, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  
    el.textContent = `${formattedDate} ${formattedTime}`;
  });
  


// routes/stripe.js
router.post('/connect/checkout', async (req, res) => {
    try {
      const userId = req.cookies.userId;
      if (!userId) {
        return res.redirect('/en/login/0')
      }
      const vendor = await Mentor.findById(req.cookies.userId); /* await User.findById(req.body.vendorId); */       // passed from form
      console.log(vendor._id)

  
      if (!vendor || !vendor.stripeAccountId) {
        return res.redirect('/error');
      }
  
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Service from Vendor',
              },
              unit_amount: 3000, // $30
            },
            quantity: 1,
          },
        ],
        payment_intent_data: {
          application_fee_amount: 300, // $3 platform fee
          transfer_data: {
            destination: vendor.stripeAccountId,
          },
        },
        success_url: `${process.env.BASE_URL}/success`,
        cancel_url: `${process.env.BASE_URL}/cancel`,
      });
  
      res.redirect(session.url);
    } catch (err) {
      console.error(err);
      res.redirect('/error');
    }
});