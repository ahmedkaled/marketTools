const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const apiRoutes = require('./routes/api');

const app = express();
app.use(express.json());
app.use(cors());

// استخدام API Routes أولاً قبل static files
app.use('/api', apiRoutes);

app.use(express.static('public'));

// الاتصال بقاعدة البيانات
mongoose.connect('mongodb://localhost:27017/AdwatakDB')
    .then(() => console.log('✅ تم الاتصال بقاعدة بيانات أدواتك أونلاين'))
    .catch(err => console.error('❌ فشل الاتصال:', err));

app.listen(5000, () => console.log('🚀 السيرفر يعمل على المنفذ 5000'));