var express = require('express');
var router = express.Router();
const userModel = require('./users');
const postModel = require('./posts');
const passport = require('passport');
const upload = require('./multer');



const localstratergy =require("passport-local");
passport.use(new localstratergy(userModel.authenticate()));


router.get('/', function(req, res, next) {
  res.render('index', { title: 'Express' });
});

router.get("/login", function(req, res, next) { 
    res.render("login", { error: req.flash('error') });
});


router.get("/profile",isLoggedIn, async function(req,res,next){
  const user = await userModel.findOne({
    username: req.session.passport.user
  })
  .populate({
  path: "posts",
  match: { deleted: false }
});

  res.render("profile", {user});

});


router.get("/feed", function(req, res, next) { 
    res.render("feed");
});

router.post("/upload",isLoggedIn, upload.single("file"),async function(req,res,next){
  if(!req.file){
   return res.status(400).render("uploadfailure.ejs")
  }
  const user = await userModel.findOne({username: req.session.passport.user});
  const post= await postModel.create({
    image: req.file.filename,
    imagetext: req.body.imagecaption,
    userid: user._id,
  })
   user.posts.push(post._id);
   await user.save();
   return res.redirect("/profile");
});


router.get("/alldesigns",isLoggedIn, function(req,res,next){
  res.render("alldesigns");
});

router.get("/rrfeed",isLoggedIn, function(req,res,next){
  res.render("rrfeed");
});


router.post("/register", function(req, res){
  const userData= new userModel({
      username: req.body.username ,
     
      email: req.body.email,
      
      fullname: req.body.fullname,
    });
    userModel.register(userData, req.body.password)
    .then(function(){
      passport.authenticate("local")(req,res, function(){
        res.redirect("/profile");
      })
    })
  })

  router.post("/login", passport.authenticate("local", {
    successRedirect: "/profile",
    failureRedirect: "/login",
    failureFlash: true

  }), function(req,res){

  });

  router.post("/delete/:id", isLoggedIn, async (req, res) => {
  await postModel.findByIdAndUpdate(req.params.id, { deleted: true });
  res.redirect("/profile");
});


  router.get('/logout', function(req, res, next){
  req.logout(function(err) {
    if (err) { return next(err); }
    res.redirect('/');
  });
});

router.get('/feed', function(req, res, next) {
  res.send('/feed');
});

function isLoggedIn(req,res,next){
  if(req.isAuthenticated()) return next();
  res.redirect("/login");
}
module.exports = router;

