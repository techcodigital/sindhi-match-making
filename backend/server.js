const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const axios = require('axios');

require('dotenv').config({ path: path.join(__dirname, '.env') });

// Cloudinary Configuration
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});



const PORT = Number(process.env.PORT || 4000);
const otpStore = new Map();
const otpCooldown = new Map();
const databaseFile = path.join(__dirname, 'data', 'database.json');

const image = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=80`;

const men = [
  ['arjun','Arjun K.',30,'Pune','Software Engineer','B.Tech, VJTI',"5'10\"",'Sindhi'],
  ['rohan','Rohan S.',29,'Delhi','Entrepreneur','MBA, ISB',"6'0\"",'Sindhi'],
  ['vivaan','Vivaan M.',24,'Mumbai','Financial Analyst','B.Com, NM College',"5'9\"",'Lohana'],
  ['karan','Karan B.',27,'Ahmedabad','Civil Engineer','B.E.',"5'11\"",'Bhatia'],
  ['aditya','Aditya L.',32,'Bengaluru','Product Manager','MBA, IIM',"5'10\"",'Sindhi'],
  ['rahul','Rahul J.',22,'Indore','Graphic Designer','B.Des',"5'8\"",'Sindhi'],
  ['dev','Dev R.',35,'Hyderabad','Consultant','MBA, XLRI',"6'1\"",'Lohana'],
  ['aman','Aman T.',28,'Jaipur','Doctor','MBBS',"5'11\"",'Sindhi'],
  ['yash','Yash P.',26,'Surat','Business Owner','BBA',"5'9\"",'Bhatia'],
  ['samar','Samar D.',31,'Chennai','Chartered Accountant','CA',"5'10\"",'Sindhi']
];

const women = [
  ['kavya','Kavya M.',27,'Mumbai','Product Designer','B.Des, NIFT',"5'5\"",'Sindhi'],
  ['riya','Riya A.',26,'Bengaluru','Chartered Accountant','CA',"5'4\"",'Sindhi'],
  ['meera','Meera T.',24,'Pune','Marketing Manager','MBA, Symbiosis',"5'3\"",'Lohana'],
  ['ananya','Ananya R.',29,'Delhi','Lawyer','LLB, DU',"5'6\"",'Sindhi'],
  ['isha','Isha B.',22,'Ahmedabad','Content Strategist','BA, St. Xavier’s',"5'2\"",'Bhatia'],
  ['simran','Simran K.',31,'Jaipur','Doctor','MBBS',"5'7\"",'Sindhi'],
  ['naina','Naina S.',28,'Hyderabad','Data Analyst','B.Tech',"5'5\"",'Lohana'],
  ['priya','Priya J.',25,'Indore','Teacher','M.A., B.Ed',"5'4\"",'Sindhi'],
  ['tara','Tara P.',33,'Chennai','Architect','B.Arch',"5'6\"",'Bhatia'],
  ['sonal','Sonal D.',30,'Surat','Business Owner','B.Com',"5'3\"",'Sindhi']
];

const malePhotos = [
  'photo-1500648767791-00dcc994a43e',
  'photo-1507003211169-0a1dd7228f2d',
  'photo-1501196354995-cbb51c65aaea',
  'photo-1504593811423-6dd665756598',
  'photo-1502823403499-6ccfcf4fb453'
];

const femalePhotos = [
  'photo-1534528741775-53994a69daeb',
  'photo-1494790108377-be9c29b29330',
  'photo-1517841905240-472988babdf9',
  'photo-1524504388940-b1c1722653e1',
  'photo-1544005313-94ddf0286df2'
];

const createSeedProfiles = () => [
  ...women.map((item, index) => makeProfile(item, 'Woman', femalePhotos[index % femalePhotos.length])),
  ...men.map((item, index) => makeProfile(item, 'Man', malePhotos[index % malePhotos.length]))
];

function makeProfile([id, name, age, city, occupation, education, height, caste], gender, photoId) {
  return {
    id, name, age, city, occupation, education, height, caste,
    gender,
    religion: gender === 'Woman' && name === 'Simran K.' ? 'Sikh' : 'Hindu',
    income: age > 30 ? '25–30 LPA' : '12–18 LPA',
    image: image(photoId),
    verified: true,
    completion: 90,
    about: 'A verified member who values family, honesty and a meaningful partnership.',
    isSeed: true
  };
}

function initialDatabase() {
  return {
    users: [],
    sessions: {},
    profiles: createSeedProfiles(),
    favourites: {},
    interests: [],
    memberships: {},
    notifications: []
  };
}

// MongoDB model: one document stores the existing application state.
const stateSchema = new mongoose.Schema({
  key: { type: String, unique: true, required: true },
  data: { type: mongoose.Schema.Types.Mixed, required: true }
}, { versionKey: false });

const AppState = mongoose.models.AppState ||
  mongoose.model('AppState', stateSchema, 'app_state');

// Import existing local JSON data on first MongoDB connection.
async function readDatabase() {
  let record = await AppState.findOne({ key: 'main' }).lean();

  if (record) return record.data;

  let database;

  if (fs.existsSync(databaseFile)) {
    database = JSON.parse(fs.readFileSync(databaseFile, 'utf8'));
    console.log('Existing local database found. Importing into MongoDB...');
  } else {
    database = initialDatabase();
    console.log('Creating initial application database...');
  }

  await AppState.create({ key: 'main', data: database });

  console.log('Application data is ready in MongoDB.');
  return database;
}

async function writeDatabase(database) {
  await AppState.updateOne(
    { key: 'main' },
    { $set: { data: database } },
    { upsert: true }
  );
}

function send(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS'
  });
  response.end(JSON.stringify(body));
}

function readEnvValue(name) {
  if (process.env[name]) return process.env[name];

  for (const file of [
    path.join(__dirname, '..', '.env.local'),
    path.join(__dirname, '..', 'frontend', '.env.local')
  ]) {
    try {
      const line = fs.readFileSync(file, 'utf8')
        .split(/\r?\n/)
        .find(row => row.trim().startsWith(`${name}=`));

      if (line) {
        return line.slice(line.indexOf('=') + 1)
          .trim()
          .replace(/^['"]|['"]$/g, '');
      }
    } catch {}
  }

  return '';
}

async function verifyFirebaseIdToken(idToken) {
  const apiKey =
    readEnvValue('FIREBASE_WEB_API_KEY') ||
    readEnvValue('NEXT_PUBLIC_FIREBASE_API_KEY');

  if (!apiKey) throw new Error('Firebase API key is missing on the backend.');

  const result = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    }
  );

  const payload = await result.json();

  if (!result.ok || !payload.users?.[0]?.phoneNumber) {
    throw new Error('Firebase ID token is invalid or has no verified phone number.');
  }

  return payload.users[0];
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = '';

    request.on('data', chunk => body += chunk);

    request.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
  });
}
// gpt update ...
async function sendApitxtOtp(mobile, otp) {
  const authkey = process.env.APITXT_AUTH_KEY;

  if (!authkey) {
    throw new Error('APITxT API key missing in backend .env');
  }

  const result = await axios.get('https://apitxt.com/api/sendOTP', {
    params: {
      authkey,
      mobile,
      otp
    },
    timeout: 15000
  });

  console.log('APITxT response:', result.data);
  return result.data;
}
// .....
function currentUser(request, database) {
  const token = request.headers.authorization?.replace('Bearer ', '');
  const userId = token && database.sessions[token];
  return database.users.find(user => user.id === userId);
}

function requireUser(request, response, database) {
  const user = currentUser(request, database);

  if (!user) {
    send(response, 401, { error: 'Please sign in first.' });
    return null;
  }

  return user;
}

function uniqueProfiles(values) {
  return [...new Set(values)].sort();
}

function matchRange(age, range) {
  if (!range) return true;
  const [min, max] = range.split('-').map(Number);
  return age >= min && age <= max;
}

function ageFromDob(dob) {
  if (!dob) return 25;

  const birth = new Date(dob);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();

  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) {
    age--;
  }

  return age;
}

const server = http.createServer(async (request, response) => {
  if (request.method === 'OPTIONS') return send(response, 204, {});

  const url = new URL(request.url, `http://${request.headers.host}`);

  try {
    const database = await readDatabase();

    if (request.method === 'GET' && url.pathname === '/') {
      return send(response, 200, {
        ok: true,
        message: 'Sindhi Match Making API is running.',
        health: '/api/health'
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/health') {
      return send(response, 200, {
        ok: true,
        storage: 'mongodb',
        database: mongoose.connection.name
      });
    }
// SEND OTP
if (request.method === 'POST' && url.pathname === '/api/auth/send-otp') {
  const { mobile } = await readBody(request);
  const phone = String(mobile || '').replace(/\D/g, '');

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return send(response, 400, { error: 'Invalid mobile number.' });
  }

  const lastSent = otpCooldown.get(phone);

  if (lastSent && Date.now() - lastSent < 30000) {
    return send(response, 429, {
      error: 'Please wait 30 seconds before requesting another OTP.'
    });
  }

  const otp = crypto.randomInt(100000, 1000000).toString();

  try {
    await sendApitxtOtp(`91${phone}`, otp);

    otpStore.set(phone, {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
      attempts: 0
    });

    otpCooldown.set(phone, Date.now());

    return send(response, 200, {
      success: true,
      message: 'OTP sent successfully.'
    });
  } catch (error) {
    console.error('APITxT error:', error.response?.data || error.message);

    return send(response, 502, {
      error: 'OTP could not be sent. Please try again.'
    });
  }
}

// VERIFY OTP
if (request.method === 'POST' && url.pathname === '/api/auth/verify-otp') {
  const { mobile, otp } = await readBody(request);
  const phone = String(mobile || '').replace(/\D/g, '');
  const record = otpStore.get(phone);

  if (!/^[6-9]\d{9}$/.test(phone) || !record) {
    return send(response, 400, {
      error: 'Please request a new OTP.'
    });
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(phone);
    return send(response, 400, { error: 'OTP expired.' });
  }

  if (record.attempts >= 5) {
    otpStore.delete(phone);
    return send(response, 429, {
      error: 'Too many incorrect attempts. Request a new OTP.'
    });
  }

  record.attempts++;

  if (String(otp || '') !== record.otp) {
    return send(response, 400, { error: 'Incorrect OTP.' });
  }

  otpStore.delete(phone);

  const normalizedPhone = `+91${phone}`;

  let user = database.users.find(
    item => item.phone === normalizedPhone
  );

  if (!user) {
    user = {
      id: crypto.randomUUID(),
      phone: normalizedPhone,
      profileId: null,
      createdAt: new Date().toISOString()
    };

    database.users.push(user);
  }

  const token = crypto.randomBytes(32).toString('hex');
  database.sessions[token] = user.id;

  await writeDatabase(database);

  return send(response, 200, {
    token,
    user: {
      id: user.id,
      phone: user.phone,
      profileId: user.profileId
    },
    profile: user.profileId
      ? database.profiles.find(
          profile => profile.id === user.profileId
        )
      : null
  });
}
// .....
    if (request.method === 'POST' && url.pathname === '/api/auth/firebase-login') {
      const { idToken = '' } = await readBody(request);

      if (typeof idToken !== 'string' || idToken.length < 100) {
        return send(response, 400, { error: 'A valid Firebase ID token is required.' });
      }

      let firebaseUser;

      try {
        firebaseUser = await verifyFirebaseIdToken(idToken);
      } catch (error) {
        return send(response, 401, { error: error.message || 'Phone verification failed.' });
      }

      const normalizedPhone = firebaseUser.phoneNumber;

      let user = database.users.find(item => item.phone === normalizedPhone);

      if (!user) {
        user = {
          id: crypto.randomUUID(),
          phone: normalizedPhone,
          firebaseUid: firebaseUser.localId,
          profileId: null,
          createdAt: new Date().toISOString()
        };

        database.users.push(user);
      } else {
        user.firebaseUid = firebaseUser.localId;
      }

      const token = crypto.randomBytes(32).toString('hex');
      database.sessions[token] = user.id;

      await writeDatabase(database);

      return send(response, 200, {
        token,
        user: {
          id: user.id,
          phone: user.phone,
          profileId: user.profileId
        },
        profile: user.profileId
          ? database.profiles.find(profile => profile.id === user.profileId)
          : null
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/auth/me') {
      const user = requireUser(request, response, database);
      if (!user) return;

      return send(response, 200, {
        user,
        profile: user.profileId
          ? database.profiles.find(profile => profile.id === user.profileId)
          : null
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/profiles/me') {
      const user = requireUser(request, response, database);
      if (!user) return;

      const details = await readBody(request);

      const existing = user.profileId &&
        database.profiles.find(profile => profile.id === user.profileId);

      const profile = {
        ...(existing || {}),
        ...details,
        id: existing?.id || crypto.randomUUID(),
        name: details.name || 'New member',
        gender: details.gender === 'Man' ? 'Man' : 'Woman',
        image: existing?.image || image(
          details.gender === 'Man' ? malePhotos[0] : femalePhotos[0]
        ),
        verified: false,
        completion: 100,
        religion: details.religion || 'Hindu',
        caste: details.caste || 'Sindhi',
        income: details.income || 'Prefer not to say',
        about: details.about || '',
        height: details.height || '',
        city: details.city || '',
        occupation: details.occupation || '',
        education: details.education || '',
        age: ageFromDob(details.dob),
        isSeed: false
      };

      if (existing) {
        Object.assign(existing, profile);
      } else {
        database.profiles.push(profile);
      }

      user.profileId = profile.id;

      database.notifications.unshift({
        id: crypto.randomUUID(),
        userId: user.id,
        text: 'Your profile has been saved successfully.',
        time: 'Just now'
      });

      await writeDatabase(database);
      return send(response, 200, profile);
    }
// gptupdate 

// if (request.method === 'POST' && url.pathname === '/api/upload/profile-images') {
//   const user = requireUser(request, response, database);
//   if (!user) return;

//   const profile = database.profiles.find(
//     item => item.id === user.profileId
//   );

//   if (!profile) {
//     return send(response, 404, { error: 'Profile not found. Save your profile first.' });
//   }

//   const { images } = await readBody(request);

//   if (!Array.isArray(images) || images.length < 1 || images.length > 4) {
//     return send(response, 400, { error: 'Please upload between 1 and 4 photos.' });
//   }

//   if (!images.every(item =>
//     typeof item === 'string' && item.startsWith('data:image/')
//   )) {
//     return send(response, 400, { error: 'Invalid image format.' });
//   }

//   const uploadedImages = [];

//   for (const imageData of images) {
//     const uploaded = await cloudinary.uploader.upload(imageData, {
//       folder: 'sindhi-match-making/profiles',
//       resource_type: 'image',
//       transformation: [
//         { width: 1200, height: 1200, crop: 'limit' },
//         { quality: 'auto', fetch_format: 'auto' }
//       ]
//     });

//     uploadedImages.push({
//       url: uploaded.secure_url,
//       publicId: uploaded.public_id
//     });
//   }

//   profile.images = uploadedImages;
//   profile.image = uploadedImages[0].url;
//   profile.imagePublicId = uploadedImages[0].publicId;

//   await writeDatabase(database);

//   return send(response, 200, {
//     success: true,
//     images: uploadedImages
//   });
// }


if (request.method === 'POST' && url.pathname === '/api/upload/profile-images') {
  const user = requireUser(request, response, database);
  if (!user) return;

  const profile = database.profiles.find(
    item => item.id === user.profileId
  );

  if (!profile) {
    return send(response, 404, {
      error: 'Profile not found. Save your profile first.'
    });
  }

  const {
    images = [],
    keepPublicIds = []
  } = await readBody(request);

  if (!Array.isArray(images) || !Array.isArray(keepPublicIds)) {
    return send(response, 400, { error: 'Invalid photo data.' });
  }

  const existingImages = Array.isArray(profile.images)
    ? profile.images
    : (
        profile.image && profile.imagePublicId
          ? [{ url: profile.image, publicId: profile.imagePublicId }]
          : []
      );

  const existingIds = new Set(
    existingImages.map(item => item.publicId).filter(Boolean)
  );

  if (
    keepPublicIds.length > 4 ||
    new Set(keepPublicIds).size !== keepPublicIds.length ||
    !keepPublicIds.every(id =>
      typeof id === 'string' && existingIds.has(id)
    )
  ) {
    return send(response, 400, { error: 'Invalid existing photos.' });
  }

  const retainedImages = existingImages.filter(item =>
    keepPublicIds.includes(item.publicId)
  );

  if (retainedImages.length + images.length > 4) {
    return send(response, 400, {
      error: 'You can upload a maximum of 4 photos.'
    });
  }

  if (!images.every(item =>
    typeof item === 'string' &&
    /^data:image\/(jpeg|jpg|png|webp);base64,/.test(item)
  )) {
    return send(response, 400, { error: 'Invalid image format.' });
  }

  const uploadedImages = [];

  try {
    for (const imageData of images) {
      const uploaded = await cloudinary.uploader.upload(imageData, {
        folder: 'sindhi-match-making/profiles',
        resource_type: 'image',
        transformation: [
          { width: 1200, height: 1200, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' }
        ]
      });

      uploadedImages.push({
        url: uploaded.secure_url,
        publicId: uploaded.public_id
      });
    }

    const finalImages = [...retainedImages, ...uploadedImages];

    profile.images = finalImages;
    profile.image = finalImages[0]?.url || '';
    profile.imagePublicId = finalImages[0]?.publicId || null;

    await writeDatabase(database);

    // Delete photos removed by the user from Cloudinary.
    const removedImages = existingImages.filter(item =>
      item.publicId &&
      !finalImages.some(photo => photo.publicId === item.publicId)
    );

    for (const photo of removedImages) {
      try {
        await cloudinary.uploader.destroy(photo.publicId);
      } catch (deleteError) {
        console.error('Old photo deletion failed:', deleteError.message);
      }
    }

    return send(response, 200, {
      success: true,
      images: finalImages
    });

  } catch (error) {
    // Clean up newly uploaded photos if the operation fails.
    for (const photo of uploadedImages) {
      try {
        await cloudinary.uploader.destroy(photo.publicId);
      } catch (cleanupError) {
        console.error('Upload cleanup failed:', cleanupError.message);
      }
    }

    throw error;
  }
}

// .................
    if (request.method === 'GET' && url.pathname === '/api/discover') {
      const user = currentUser(request, database);

      const ownProfile = user?.profileId &&
        database.profiles.find(profile => profile.id === user.profileId);

      const viewerGender =
        ownProfile?.gender || url.searchParams.get('viewerGender') || 'Woman';

      const lookingFor = viewerGender === 'Woman' ? 'Man' : 'Woman';

      const query = (url.searchParams.get('q') || '').toLowerCase();
      const city = (url.searchParams.get('city') || '').toLowerCase();

      const list = database.profiles.filter(profile =>
        profile.gender === lookingFor &&
        profile.id !== ownProfile?.id &&
        matchRange(profile.age, url.searchParams.get('age')) &&
        (!query || `${profile.name} ${profile.city} ${profile.occupation}`.toLowerCase().includes(query)) &&
        (!city || profile.city.toLowerCase().includes(city)) &&
        ['height', 'religion', 'caste', 'education', 'occupation'].every(
          field => !url.searchParams.get(field) ||
            profile[field] === url.searchParams.get(field)
        )
      );

      return send(response, 200, {
        profiles: list,
        lookingFor,
        filters: {
          height: uniqueProfiles(list.map(profile => profile.height)),
          religion: uniqueProfiles(database.profiles.map(profile => profile.religion)),
          caste: uniqueProfiles(database.profiles.map(profile => profile.caste)),
          education: uniqueProfiles(database.profiles.map(profile => profile.education)),
          occupation: uniqueProfiles(database.profiles.map(profile => profile.occupation))
        }
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/profiles') {
      return send(response, 200, database.profiles);
    }

    if (request.method === 'GET' && url.pathname.startsWith('/api/profiles/')) {
      const profile = database.profiles.find(
        item => item.id === url.pathname.split('/').pop()
      );

      return profile
        ? send(response, 200, profile)
        : send(response, 404, { error: 'Profile not found.' });
    }

    if (request.method === 'POST' && url.pathname.startsWith('/api/favourites/')) {
      const user = requireUser(request, response, database);
      if (!user) return;

      const profileId = url.pathname.split('/').pop();
      const favourites = new Set(database.favourites[user.id] || []);

      favourites.has(profileId)
        ? favourites.delete(profileId)
        : favourites.add(profileId);

      database.favourites[user.id] = [...favourites];

      await writeDatabase(database);

      return send(response, 200, {
        favouriteIds: database.favourites[user.id]
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/favourites') {
      const user = requireUser(request, response, database);
      if (!user) return;

      return send(response, 200, {
        favouriteIds: database.favourites[user.id] || []
      });
    }

    if (request.method === 'POST' && url.pathname.startsWith('/api/interests/')) {
      const user = requireUser(request, response, database);
      if (!user) return;

      database.interests.push({
        id: crypto.randomUUID(),
        fromUserId: user.id,
        profileId: url.pathname.split('/').pop(),
        createdAt: new Date().toISOString()
      });

      await writeDatabase(database);
      return send(response, 201, { success: true });
    }

    if (request.method === 'GET' && url.pathname === '/api/notifications') {
      const user = requireUser(request, response, database);
      if (!user) return;

      return send(response, 200,
        database.notifications.filter(item => item.userId === user.id)
      );
    }

    if (request.method === 'GET' && url.pathname === '/api/plans') {
      return send(response, 200, [
        {
          name: 'For Her',
          price: 'Free',
          note: 'Always complimentary for women',
          features: [
            'Create your detailed profile',
            'Discover verified matches',
            'Express your interest',
            'Private & secure'
          ]
        },
        {
          name: 'For Him',
          price: '₹200',
          note: 'per month, cancel anytime',
          featured: true,
          features: [
            'Everything in Free',
            'View contact details',
            'Unlimited interests',
            'Priority visibility'
          ]
        }
      ]);
    }

    if (request.method === 'POST' && url.pathname === '/api/memberships') {
      const user = requireUser(request, response, database);
      if (!user) return;

      const { plan } = await readBody(request);

      database.memberships[user.id] = {
        plan,
        updatedAt: new Date().toISOString()
      };

      await writeDatabase(database);
      return send(response, 200, { success: true, plan });
    }

    return send(response, 404, { error: 'API route not found.' });

  } catch (error) {
    console.error('API error:', error);

    return send(response, 500, {
      error: error.message || 'Request failed.'
    });
  }
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use.`);
    process.exitCode = 1;
    return;
  }

  throw error;
});

// Connect MongoDB first, then start the API server.
async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in backend/.env');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  console.log('MongoDB connected successfully.');
  console.log(`Database: ${mongoose.connection.name}`);

  server.listen(PORT, () => {
    console.log(`Sindhi Match Making API running at http://localhost:${PORT}`);
  });
}

startServer().catch(error => {
  console.error('Server startup failed:', error.message);
  process.exit(1);
});
