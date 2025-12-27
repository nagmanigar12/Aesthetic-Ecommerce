const express = require('express');
const router = express.Router();
const Subscriber = require("../models/NlLetterSubs.model.js");

router.post("/subscribe", async(req , res )=>{
    const {email} = req.body;

      if (!email) {
    return res.status(400).json({ msg: "Email is required" });
  }

  try {
    await Subscriber.create({email});
    res.json({msg : "Subscribed Successfully"});
  }
  catch (err) {
     res.status(400).json({ msg: "Email already exists" });
  }
})

module.exports = router;

