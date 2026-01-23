const express = require('express');
const router = express.Router();
const {routeDescriptionEN} = require('../../public/js/route-description');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

const ProductCourse = require('../models/ProductCourse');
const Profile = require('../models/Profile');
const Mentor = require('../models/Mentor');


/* ---------------------------------------- .../stripe */
//Stripe onboarding
router.post('/connect/onboard', async (req, res) => {
  try {
    const user = await Mentor.findById(req.cookies.userId);

    if (!user.stripeAccountId) {
      // Get website from request body/query, or use default
      let website = req.body?.website || req.query?.website || null;
      
      // If no website provided, use default
      if (!website) {
        website = 'www.talkingjet.com';
      }
      
      // Ensure website has protocol (https://)
      if (website && !website.startsWith('http://') && !website.startsWith('https://')) {
        website = `https://${website}`;
      }

      const account = await stripe.accounts.create({
        type: 'express',
        email: user.email,
        metadata: { userId: user._id.toString() },
        capabilities: {
          transfers: { requested: true },
        },
        business_profile: {
          url: website,
        },
      });
      user.stripeAccountId = account.id;
    } else {
      // Account already exists - update website if not set or if provided in request
      try {
        const existingAccount = await stripe.accounts.retrieve(user.stripeAccountId);
        
        // If account doesn't have a website, or if website is provided in request, update it
        const websiteFromRequest = req.body?.website || req.query?.website;
        if (!existingAccount.business_profile?.url || websiteFromRequest) {
          let website = websiteFromRequest || 'www.talkingjet.com';
          
          // Ensure website has protocol (https://)
          if (website && !website.startsWith('http://') && !website.startsWith('https://')) {
            website = `https://${website}`;
          }
          
          await stripe.accounts.update(user.stripeAccountId, {
            business_profile: {
              url: website,
            },
          });
        }
      } catch (updateErr) {
        // Log error but don't block onboarding if update fails
        console.error('Error updating Stripe account website:', updateErr);
      }
    }
    if (req.query.upgrade) {
      switch (req.query.upgrade) {
        case "1":
          user.level[1] = 11;
          break;
        case "2":
          user.level[2] = 24;
          break;
        default:
          break;
      }
    }
    await user.save();

    const accountLink = await stripe.accountLinks.create({
      account: user.stripeAccountId,
      refresh_url: `${process.env.BASE_URL}/stripe/connect/onboard/refresh`,
      return_url: `${process.env.BASE_URL}/stripe/connect/onboard/return`,
      type: 'account_onboarding',
    });

    res.redirect(accountLink.url);
  } catch (err) {
    console.error(err);
    res.redirect('/error');
  }
});

router.get('/connect/onboard/return', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) return res.redirect('/en/login/0');

    // Optional: Check if onboarding was completed
    const mentor = await Mentor.findById(userId);
    if (!mentor || !mentor.stripeAccountId) return res.redirect(`/en/mentor/settings-level?alert=stripe_onboarding_not`);

    const account = await stripe.accounts.retrieve(mentor.stripeAccountId);

    // Stripe flag that means the onboarding form was submitted
    if (account.details_submitted) {
      // Optional: Save status to DB
      mentor.stripe.active = true;
      await mentor.save();

      return res.redirect(`/en/mentor/settings-level?alert=stripe_onboarding_ok`);
    } else {
      return res.redirect(`/en/mentor/settings-level?alert=stripe_onboarding_not`);
    }

  } catch (error) {
    console.log(error);
    res.redirect('/en/login/0');
  }
});

router.get('/connect/onboard/refresh', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) return res.redirect('/en/login/0');

    const mentor = await Mentor.findById(userId);
    if (!mentor || !mentor.stripeAccountId) return res.redirect(`/en/mentor/settings-level?alert=stripe_onboarding_not`);

    // Generate a fresh onboarding link
    const accountLink = await stripe.accountLinks.create({
      account: mentor.stripeAccountId,
      refresh_url: `${process.env.BASE_URL}/stripe/connect/onboard/refresh`,
      return_url: `${process.env.BASE_URL}/stripe/connect/onboard/return`,
      type: 'account_onboarding',
    });

    res.redirect(accountLink.url);

  } catch (error) {
    console.log(error);
    res.redirect('/en/login/0');
  }
});
//Crete product and set price in DB
router.post('/connect/create-product', async (req, res) => {
  try {
    const {priceEUR} = req.body;
    const userId = req.cookies.userId;
    if (!userId) return res.redirect('/en/login/0');

    const mentor = await Mentor.findById(userId);
    if (!mentor || !mentor.stripeAccountId) return res.redirect(`/en/mentor/settings-level?alert=stripe_onboarding_not`);

    let productName;
    let mentorLevel;
    if (req.query.mentor) {
      switch (req.query.mentor) {
          case 'advanced':
              productName = `Advanced mentoring Session by ${mentor.fname} ${mentor.lname}`;
              mentorLevel = 1;
              break;
          case 'professional':
              productName = `Professional mentoring Session by ${mentor.fname} ${mentor.lname}`;
              mentorLevel = 2;
              break;
          default:
            productName = `Mentoring Session`              
              break;
      }
  }
    //Create Product in Stripe
    const product = await stripe.products.create({
      name: productName,
      description: '1-on-1 virtual mentoring session',
      metadata: {
        mentorId: mentor._id.toString(),
      },
    });

    //Create Price for the product
    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: Math.round(Number(priceEUR) * 100), // e.g. €30.00
      currency: 'eur',
      metadata: {
        mentorId: mentor._id.toString(),
      }
    });

    //Save to DB
    mentor.level[0] = mentorLevel;
    mentor.stripe.eur = priceEUR;
    mentor.stripe.product = product.id;
    mentor.stripe.price = price.id;
    await mentor.save();

    res.redirect('/en/mentor/settings-level?alert=stripe_product_created');

  } catch (err) {
    console.error('Stripe product creation error:', err);
    res.redirect('/dashboard?product=error');
  }
});

//Stripe dashboard
router.get('/connect/dashboard', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) return res.redirect('/en/login/0');

    const mentor = await Mentor.findById(userId);
    if (!mentor || !mentor.stripeAccountId) return res.redirect('/en/login/0');

    const loginLink = await stripe.accounts.createLoginLink(mentor.stripeAccountId);

    //Redirect user to their one-time login link
    res.redirect(loginLink.url);
  } catch (error) {
    console.error('Stripe dashboard access error:', error);
    res.redirect("/en/login/0")
  }
});

//Stripe subscribe
router.post('/connect/checkout/subscription', async (req, res) => {
  try {
    //Find userId fro Profile
    const userId = req.cookies.userId;
    if (!userId) {
      return res.redirect('/en/login/0');
    }
    //Find userId Profile to check stripeCustomerId, if not - create
    let user = await Profile.findById(userId);
    if (!user.stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          userId: user._id.toString(), // optional
        }
      });
      user.subscriptionStart = new Date(),
      user.stripeCustomerId = customer.id;
      await user.save();
    }
    
    //Set URL for lang
    let success_url_lang = `${process.env.BASE_URL}/en/profile/${user._id}?alert=stripe_subsc_success`;
    let cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=en`;
    if (req.query.lang) {
      switch (req.query.lang) {
        case "lv":
          success_url_lang = `${process.env.BASE_URL}/lv/profile/${user._id}?alert=stripe_subsc_success`
          cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=lv`
          break;
        default:
          success_url_lang = `${process.env.BASE_URL}/en/profile/${user._id}?alert=stripe_subsc_success`
          cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=en`
          break;
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: user.stripeCustomerId,
      line_items: [
        {
          price: process.env.STRIPE_SUBSC_PRICE_ID,
          quantity: 1,
        },
      ],
      success_url: success_url_lang, //`${process.env.BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`
      cancel_url: cancel_url_lang,
    });

    res.redirect(session.url);
  } catch (err) {
    console.error(err);
    res.redirect('/error');
  }
});
//Cancel Stripe subscription
router.post('/connect/checkout/unsubscribe', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) return res.redirect('/en/login/0');

    const user = await Profile.findById(userId);
    if (!user || !user.subscriptionId) {
      return res.redirect(`/en/profile/${user._id}?alert=subscription_not_found`);
    }

    // Cancel the subscription immediately (you can also set cancel_at_period_end: true)
    const canceledSubscription = await stripe.subscriptions.del(user.subscriptionId);

    // Optionally update DB to reflect cancellation
    user.subscriptionId = null;
    user.subscriptionStart = null;
    user.subscriptionEnd = null;
    await user.save();

    res.redirect(`/en/profile/${user._id}?alert=subscription_cancelled`);
  } catch (err) {
    console.error('Unsubscribe error:', err);
    res.redirect(`/en/profile/${user._id}?alert=subscription_cancelled`);
  }
});


//Stripe checkout for course
router.post('/checkout/product', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) return res.redirect('/en/login/0');

    const user = await Profile.findById(userId);
    const productCourse = await ProductCourse.findById(req.body.productId)

    if (!user || !productCourse) return res.redirect('/en/login/0');

    //Check the customer in DB and Stripe
    let customer;
    try {
      if (!user.stripeCustomerId) {
        // No ID in DB, create new customer
        customer = await stripe.customers.create({
          email: user.email,
          metadata: { userId: user._id.toString() }
        });
        user.stripeCustomerId = customer.id;
        await user.save();
      } else {
        // Try to retrieve existing customer
        customer = await stripe.customers.retrieve(user.stripeCustomerId);
      }
    } catch (err) {
      if (err.code === 'resource_missing') {
        // Stripe says customer doesn't exist — recreate it
        customer = await stripe.customers.create({
          email: user.email,
          metadata: { userId: user._id.toString() }
        });
        user.stripeCustomerId = customer.id;
        await user.save();
      } else {
        throw err;
      }
    }


    // Retrieve price from Stripe (to access unit amount, etc.)
    const stripePrice = await stripe.prices.retrieve(productCourse.priceId, {
      expand: ['product'], // optional, if you want to read the product name
    });

    const totalAmount = stripePrice.unit_amount; // in cents
    const platformFee = Math.round(totalAmount * 0.20); // you keep 20%

    //Set URL for lang
    let success_url_lang = `${process.env.BASE_URL}/en/profile/self-help-purchase-list/${user._id}?alert=stripe_course_success`
    let cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=en`
    if (req.query.lang) {
      switch (req.query.lang) {
        case "lv":
          success_url_lang = `${process.env.BASE_URL}/lv/profile/self-help-purchase-list/${user._id}?alert=stripe_course_success`
          cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=lv`
          break;
        default:
          success_url_lang = `${process.env.BASE_URL}/en/profile/self-help-purchase-list/${user._id}?alert=stripe_course_success`
          cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=en`
          break;
      }
    }

    // Create Checkout Session using existing price
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer: user.stripeCustomerId,
      line_items: [
        {
          price: productCourse.priceId,
          quantity: 1,
        },
      ],
      metadata: {
        productType: "course",
        productTitle: 'Course: '+ productCourse.title.toString(),
        productCourseId: productCourse._id.toString(), //MongoDB product document ID
      },
      payment_intent_data: {
        application_fee_amount: platformFee, // you keep this
        transfer_data: {
          destination: productCourse.stripeConnect[0], // mentor gets 80%
        },
      },
      success_url: success_url_lang,
      cancel_url: cancel_url_lang,
    });

    // Push productId to user.purchased.courses if not already present
    if (!user.purchased) user.purchased = { courses: [], videos: [] };
    if (!user.purchased.courses.includes(productCourse._id.toString())) {
      user.purchased.courses.push(productCourse._id.toString());
      await user.save();
    }

    res.redirect(session.url);

  } catch (err) {
    console.error('Checkout error:', err);
    res.redirect('/en/login/0');
  }
});

//Stripe checkout for mentoring
router.post('/checkout/product-mentor', async (req, res) => {
  try {
    const userId = req.cookies.userId;
    if (!userId) return res.redirect('/en/login/0');

    const user = await Profile.findById(userId);
    const mentor = await Mentor.findById(req.body.mentorId);

    if (!user || !mentor) return res.redirect('/en/login/0');

        // ---  ADD FAST CHECK HERE (capabilities: acct.capabilities, - look for transfers === 'active') ---
    /* const acct = await stripe.accounts.retrieve(mentor.stripeAccountId);
    console.log(' Stripe account check:', {
      id: acct.id,
      charges_enabled: acct.charges_enabled,
      payouts_enabled: acct.payouts_enabled,
      details_submitted: acct.details_submitted,
      capabilities: acct.capabilities,
      currently_due: acct.requirements?.currently_due,
      eventually_due: acct.requirements?.eventually_due,
    }); */
    // --- END FAST CHECK ---

    //Check the customer in DB and Stripe
    let customer;
    try {
      if (!user.stripeCustomerId) {
        // No ID in DB, create new customer
        customer = await stripe.customers.create({
          email: user.email,
          metadata: { userId: user._id.toString() }
        });
        user.stripeCustomerId = customer.id;
        await user.save();
      } else {
        // Try to retrieve existing customer
        customer = await stripe.customers.retrieve(user.stripeCustomerId);
      }
    } catch (err) {
      if (err.code === 'resource_missing') {
        // Stripe says customer doesn't exist — recreate it
        customer = await stripe.customers.create({
          email: user.email,
          metadata: { userId: user._id.toString() }
        });
        user.stripeCustomerId = customer.id;
        await user.save();
      } else {
        throw err;
      }
    }
    
    // Retrieve price from Stripe (to access unit amount, etc.)
    const stripePrice = await stripe.prices.retrieve(mentor.stripe.price, {
      expand: ['product'], // optional, if you want to read the product name
    });

    const totalAmount = stripePrice.unit_amount; // in cents
    const platformFee = Math.round(totalAmount * 0.20); // you keep 20%

    //Set URL for lang
    let success_url_lang = `${process.env.BASE_URL}/en/mentor/public/${mentor._id}?alert=bought_session`
    let cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=en`
    if (req.query.lang) {
      switch (req.query.lang) {
        case "lv":
          success_url_lang = `${process.env.BASE_URL}/lv/mentor/public/${mentor._id}?alert=bought_session`
          cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=lv`
          break;
        default:
          success_url_lang = `${process.env.BASE_URL}/en/mentor/public/${mentor._id}?alert=bought_session`
          cancel_url_lang = `${process.env.BASE_URL}/stripe/cancel?lang=en`
          break;
      }
    }

    // Create Checkout Session using existing price
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer: user.stripeCustomerId,
      line_items: [
        {
          price: mentor.stripe.price,
          quantity: 1,
        },
      ],
      metadata: {
        productType: "mentoring",
        productTitle: `Mentor session with ${mentor.fname} ${mentor.lname}`,
        mentorId: mentor._id.toString(), //MongoDB product document ID
      },
      payment_intent_data: {
        application_fee_amount: platformFee, // you keep this
        transfer_data: {
          destination: mentor.stripeAccountId, // mentor gets 80%
        },
      },
      success_url: success_url_lang,
      cancel_url: cancel_url_lang,
    });

    res.redirect(session.url);

  } catch (err) {
    console.error('Checkout error:', err);
    res.redirect('/en/login/0');
  }
});




/* --------------------------------- WEBHOOK and CANCEL */

// Stripe webhook for subscribtion .completed and .updated and product purchase
/* router.post('/webhook-stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    // INITIAL subscription (via Checkout)
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;

      //If the checkout was subscription
      if (session.mode === 'subscription') {
        const fullSession = await stripe.checkout.sessions.retrieve(session.id, {
          expand: ['subscription'],
        });
  
        const subscription = fullSession.subscription;
  
        await Profile.findOneAndUpdate(
          { stripeCustomerId: session.customer },
          {
            subscriptionId: subscription.id,
            subscriptionStart: new Date(subscription.current_period_start * 1000),
            subscriptionEnd: new Date(subscription.current_period_end * 1000),
          }
        );
      }

      //If the checkout was product purchase
      if (session.mode === 'payment') {
        //Get product type
        const productType = session.metadata?.productType;
        if (productType === 'course') {
            // Get the product ID from metadata
            const productCourseId = session.metadata?.productCourseId;

            await Profile.findOneAndUpdate(
              { stripeCustomerId: session.customer },
              { $addToSet: { 'purchased.courses': productCourseId } }
            );
        }
        if (productType === 'mentoring') {
          // Get the product ID from metadata
          const mentorId = session.metadata?.mentorId;
          console.log("webhook: "+mentorId)
          await Profile.findOneAndUpdate(
            { stripeCustomerId: session.customer },
            { $addToSet: { 'bookingCredits': mentorId } }
          );
        }
      }
    }

    // SUBSCRIPTION RENEWAL or UPDATE
    if (event.type === 'customer.subscription.updated') {
      const subscription = event.data.object;

      await Profile.findOneAndUpdate(
        { stripeCustomerId: subscription.customer },
        {
          subscriptionStart: new Date(subscription.current_period_start * 1000),
          subscriptionEnd: new Date(subscription.current_period_end * 1000),
        }
      );
    }

    res.status(200).send('Webhook processed');
  } catch (err) {
    console.error('Error processing webhook:', err);
    res.status(500).send('Webhook handler error');
  }
}); */


//If the payment is canceled
router.get('/cancel', async (req, res)=>{
  const locals = {
      lang: 'en',
      title: "Stripe cancel",
      description: routeDescriptionEN.main,
      css: "/css/style.css",
      js: "/js/script.js",
  }
  let stripeText = {
    title: "",
    text: "",
    btText: "",
    btLink: ""
  }
  try {
    const myProfile = await Profile.findOne({_id: req.cookies.userId});

    if (req.query.lang) {
      switch (req.query.lang) {
        case "en":
          stripeText.title = "";
          stripeText.text = "Payment was canceled.";
          stripeText.btText = "My profile";
          stripeText.btLink = `/en/profile/${myProfile._id}`;
          break;
        case "lv":
          stripeText.title = "";
          stripeText.text = "Maksājums tika atcelts";
          stripeText.btText = "Mans profils";
          stripeText.btLink = `/lv/profile/${myProfile._id}`;
          break;
        default:
          break;
      }
    }
  } catch (error) {
    console.log(error);
    res.redirect("/en/login/0")
  }

  res.render('english/stripe/stripe-cancel', {locals, stripeText})
});


module.exports = router;