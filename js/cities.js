const INDIAN_STATES_AND_UTS = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

const INDIAN_CITIES = [
  {
    "name": "Ahmedabad",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Ahmedabad",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Navrangpura",
      "Satellite",
      "Vastrapur",
      "Maninagar",
      "Bopal",
      "Prahlad Nagar"
    ],
    "pincodes": [
      "380001",
      "380009",
      "380015",
      "380008",
      "380058"
    ],
    "lat": 23.0225,
    "lng": 72.5714
  },
  {
    "name": "Bengaluru",
    "state": "Karnataka",
    "code": "KA",
    "district": "Bengaluru Urban",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Indiranagar",
      "Koramangala",
      "Jayanagar",
      "Whitefield",
      "Malleshwaram",
      "HSR Layout"
    ],
    "pincodes": [
      "560001",
      "560038",
      "560034",
      "560066",
      "560003",
      "560102"
    ],
    "lat": 12.9716,
    "lng": 77.5946
  },
  {
    "name": "Chennai",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Chennai",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "T. Nagar",
      "Adyar",
      "Anna Nagar",
      "Velachery",
      "Mylapore",
      "Tambaram"
    ],
    "pincodes": [
      "600001",
      "600017",
      "600020",
      "600040",
      "600042",
      "600004"
    ],
    "lat": 13.0827,
    "lng": 80.2707
  },
  {
    "name": "Delhi",
    "state": "Delhi",
    "code": "DL",
    "district": "New Delhi",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Saket",
      "Connaught Place",
      "Dwarka",
      "Rohini",
      "Lajpat Nagar",
      "Janakpuri",
      "Karol Bagh"
    ],
    "pincodes": [
      "110001",
      "110017",
      "110075",
      "110085",
      "110024",
      "110058"
    ],
    "lat": 28.6139,
    "lng": 77.209
  },
  {
    "name": "Hyderabad",
    "state": "Telangana",
    "code": "TG",
    "district": "Hyderabad",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Banjara Hills",
      "Jubilee Hills",
      "Gachibowli",
      "Madhapur",
      "Secunderabad",
      "Kukatpally"
    ],
    "pincodes": [
      "500001",
      "500034",
      "500032",
      "500081",
      "500003",
      "500072"
    ],
    "lat": 17.385,
    "lng": 78.4867
  },
  {
    "name": "Jaipur",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Jaipur",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Malviya Nagar",
      "Vaishali Nagar",
      "C-Scheme",
      "Mansarovar",
      "Bani Park",
      "Tonk Road"
    ],
    "pincodes": [
      "302001",
      "302017",
      "302021",
      "302020",
      "302016"
    ],
    "lat": 26.9124,
    "lng": 75.7873
  },
  {
    "name": "Kolkata",
    "state": "West Bengal",
    "code": "WB",
    "district": "Kolkata",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Salt Lake",
      "Park Street",
      "Ballygunge",
      "Behala",
      "Howrah",
      "New Town"
    ],
    "pincodes": [
      "700001",
      "700091",
      "700019",
      "700034",
      "700156"
    ],
    "lat": 22.5726,
    "lng": 88.3639
  },
  {
    "name": "Lucknow",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Lucknow",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Gomti Nagar",
      "Hazratganj",
      "Aliganj",
      "Indira Nagar",
      "Alambagh",
      "Mahanagar"
    ],
    "pincodes": [
      "226001",
      "226010",
      "226024",
      "226016",
      "226005"
    ],
    "lat": 26.8467,
    "lng": 80.9462
  },
  {
    "name": "Mumbai",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Mumbai",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Andheri West",
      "Bandra",
      "Dadar",
      "Powai",
      "Borivali",
      "Chembur",
      "Colaba"
    ],
    "pincodes": [
      "400001",
      "400050",
      "400053",
      "400076",
      "400092",
      "400071"
    ],
    "lat": 19.076,
    "lng": 72.8777
  },
  {
    "name": "Patna",
    "state": "Bihar",
    "code": "BR",
    "district": "Patna",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Kankarbagh",
      "Boring Road",
      "Bailey Road",
      "Rajendra Nagar",
      "Patliputra",
      "Danapur"
    ],
    "pincodes": [
      "800001",
      "800020",
      "800013",
      "800014",
      "801503"
    ],
    "lat": 25.5941,
    "lng": 85.1376
  },
  {
    "name": "Pune",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Pune",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Kothrud",
      "Erandwane",
      "Aundh",
      "Shivajinagar",
      "Baner",
      "Deccan",
      "Viman Nagar",
      "Hadapsar"
    ],
    "pincodes": [
      "411038",
      "411004",
      "411007",
      "411005",
      "411045",
      "411014"
    ],
    "lat": 18.5204,
    "lng": 73.8567
  },
  {
    "name": "Ranchi",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Ranchi",
    "popular": true,
    "hasDemoData": true,
    "localities": [
      "Lalpur",
      "Kanke Road",
      "Doranda",
      "Harmu",
      "Bariatu",
      "Hinoo"
    ],
    "pincodes": [
      "834001",
      "834008",
      "834002",
      "834009"
    ],
    "lat": 23.3441,
    "lng": 85.3096
  },
  {
    "name": "Adilabad",
    "state": "Telangana",
    "code": "TG",
    "district": "Adilabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vidya Nagar"
    ],
    "pincodes": [
      "504001"
    ],
    "lat": 19.6641,
    "lng": 78.532
  },
  {
    "name": "Agartala",
    "state": "Tripura",
    "code": "TR",
    "district": "West Tripura",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Krishnanagar",
      "Battala"
    ],
    "pincodes": [
      "799001"
    ],
    "lat": 23.8315,
    "lng": 91.2868
  },
  {
    "name": "Agra",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Agra",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sanjay Place"
    ],
    "pincodes": [
      "282001"
    ],
    "lat": 27.1767,
    "lng": 78.0081
  },
  {
    "name": "Ahilyanagar (Ahmednagar)",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Ahilyanagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Savedi"
    ],
    "pincodes": [
      "414001"
    ],
    "lat": 19.0948,
    "lng": 74.748
  },
  {
    "name": "Aizawl",
    "state": "Mizoram",
    "code": "MZ",
    "district": "Aizawl",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Zarkawt",
      "Bara Bazar"
    ],
    "pincodes": [
      "796001"
    ],
    "lat": 23.7271,
    "lng": 92.7176
  },
  {
    "name": "Ajmer",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Ajmer",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vaishali Nagar"
    ],
    "pincodes": [
      "305001"
    ],
    "lat": 26.4499,
    "lng": 74.6399
  },
  {
    "name": "Akola",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Akola",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ramdaspeth"
    ],
    "pincodes": [
      "444001"
    ],
    "lat": 20.7002,
    "lng": 77.0082
  },
  {
    "name": "Alappuzha",
    "state": "Kerala",
    "code": "KL",
    "district": "Alappuzha",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mullakkal"
    ],
    "pincodes": [
      "688001"
    ],
    "lat": 9.4981,
    "lng": 76.3388
  },
  {
    "name": "Aligarh",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Aligarh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ramghat Road"
    ],
    "pincodes": [
      "202001"
    ],
    "lat": 27.8974,
    "lng": 78.088
  },
  {
    "name": "Almora",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Almora",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mall Road"
    ],
    "pincodes": [
      "263601"
    ],
    "lat": 29.5892,
    "lng": 79.6467
  },
  {
    "name": "Along (Aalo)",
    "state": "Arunachal Pradesh",
    "code": "AR",
    "district": "West Siang",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Aalo Town"
    ],
    "pincodes": [
      "791001"
    ],
    "lat": 28.1667,
    "lng": 94.8
  },
  {
    "name": "Alwar",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Alwar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Scheme No. 2"
    ],
    "pincodes": [
      "301001"
    ],
    "lat": 27.553,
    "lng": 76.6346
  },
  {
    "name": "Ambala",
    "state": "Haryana",
    "code": "HR",
    "district": "Ambala",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ambala Cantt"
    ],
    "pincodes": [
      "133001"
    ],
    "lat": 30.3782,
    "lng": 76.7767
  },
  {
    "name": "Ambikapur",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Surguja",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gandhi Chowk"
    ],
    "pincodes": [
      "497001"
    ],
    "lat": 23.1186,
    "lng": 83.1954
  },
  {
    "name": "Amravati",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Amravati",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Camp Area"
    ],
    "pincodes": [
      "444601"
    ],
    "lat": 20.932,
    "lng": 77.7523
  },
  {
    "name": "Amritsar",
    "state": "Punjab",
    "code": "PB",
    "district": "Amritsar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ranjit Avenue"
    ],
    "pincodes": [
      "143001"
    ],
    "lat": 31.634,
    "lng": 74.8723
  },
  {
    "name": "Anand",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Anand",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vidyanagar"
    ],
    "pincodes": [
      "388001"
    ],
    "lat": 22.5645,
    "lng": 72.9289
  },
  {
    "name": "Anantapur",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Anantapur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Subhash Road"
    ],
    "pincodes": [
      "515001"
    ],
    "lat": 14.6819,
    "lng": 77.6006
  },
  {
    "name": "Anantnag",
    "state": "Jammu and Kashmir",
    "code": "JK",
    "district": "Anantnag",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Lal Chowk"
    ],
    "pincodes": [
      "192101"
    ],
    "lat": 33.7311,
    "lng": 75.1487
  },
  {
    "name": "Arrah",
    "state": "Bihar",
    "code": "BR",
    "district": "Bhojpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Nawada"
    ],
    "pincodes": [
      "802301"
    ],
    "lat": 25.5541,
    "lng": 84.6631
  },
  {
    "name": "Asansol",
    "state": "West Bengal",
    "code": "WB",
    "district": "Paschim Bardhaman",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Burnpur"
    ],
    "pincodes": [
      "713301"
    ],
    "lat": 23.6739,
    "lng": 86.9524
  },
  {
    "name": "Aurangabad (Bihar)",
    "state": "Bihar",
    "code": "BR",
    "district": "Aurangabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ramesh Chowk"
    ],
    "pincodes": [
      "824101"
    ],
    "lat": 24.7521,
    "lng": 84.3742
  },
  {
    "name": "Ayodhya",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Ayodhya",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "224001"
    ],
    "lat": 26.7922,
    "lng": 82.1998
  },
  {
    "name": "Baharampur",
    "state": "West Bengal",
    "code": "WB",
    "district": "Murshidabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Khagra"
    ],
    "pincodes": [
      "742101"
    ],
    "lat": 24.1047,
    "lng": 88.2512
  },
  {
    "name": "Balasore",
    "state": "Odisha",
    "code": "OD",
    "district": "Balasore",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "FM College Road"
    ],
    "pincodes": [
      "756001"
    ],
    "lat": 21.4934,
    "lng": 86.9135
  },
  {
    "name": "Ballari",
    "state": "Karnataka",
    "code": "KA",
    "district": "Ballari",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gandhi Nagar"
    ],
    "pincodes": [
      "583101"
    ],
    "lat": 15.1394,
    "lng": 76.9214
  },
  {
    "name": "Baramulla",
    "state": "Jammu and Kashmir",
    "code": "JK",
    "district": "Baramulla",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Tehsil Road"
    ],
    "pincodes": [
      "193101"
    ],
    "lat": 34.209,
    "lng": 74.3436
  },
  {
    "name": "Bardhaman",
    "state": "West Bengal",
    "code": "WB",
    "district": "Purba Bardhaman",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "GT Road"
    ],
    "pincodes": [
      "713101"
    ],
    "lat": 23.2324,
    "lng": 87.8615
  },
  {
    "name": "Bareilly",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Bareilly",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "243001"
    ],
    "lat": 28.367,
    "lng": 79.4304
  },
  {
    "name": "Baripada",
    "state": "Odisha",
    "code": "OD",
    "district": "Mayurbhanj",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Bazar"
    ],
    "pincodes": [
      "757001"
    ],
    "lat": 21.9373,
    "lng": 86.746
  },
  {
    "name": "Barpeta",
    "state": "Assam",
    "code": "AS",
    "district": "Barpeta",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Barpeta Road"
    ],
    "pincodes": [
      "781301"
    ],
    "lat": 26.3229,
    "lng": 91.0063
  },
  {
    "name": "Bathinda",
    "state": "Punjab",
    "code": "PB",
    "district": "Bathinda",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "151001"
    ],
    "lat": 30.211,
    "lng": 74.9455
  },
  {
    "name": "Begusarai",
    "state": "Bihar",
    "code": "BR",
    "district": "Begusarai",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Harrakh"
    ],
    "pincodes": [
      "851101"
    ],
    "lat": 25.4182,
    "lng": 86.1272
  },
  {
    "name": "Belagavi",
    "state": "Karnataka",
    "code": "KA",
    "district": "Belagavi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Tilakwadi"
    ],
    "pincodes": [
      "590001"
    ],
    "lat": 15.8497,
    "lng": 74.4977
  },
  {
    "name": "Berhampur",
    "state": "Odisha",
    "code": "OD",
    "district": "Ganjam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gandhi Nagar"
    ],
    "pincodes": [
      "760001"
    ],
    "lat": 19.315,
    "lng": 84.7941
  },
  {
    "name": "Bettiah",
    "state": "Bihar",
    "code": "BR",
    "district": "West Champaran",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Chowk"
    ],
    "pincodes": [
      "845438"
    ],
    "lat": 26.8027,
    "lng": 84.5023
  },
  {
    "name": "Bhagalpur",
    "state": "Bihar",
    "code": "BR",
    "district": "Bhagalpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Adampur",
      "Tilkamanjhi"
    ],
    "pincodes": [
      "812001"
    ],
    "lat": 25.2425,
    "lng": 86.9842
  },
  {
    "name": "Bharatpur",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Bharatpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Krishna Nagar"
    ],
    "pincodes": [
      "321001"
    ],
    "lat": 27.2152,
    "lng": 77.503
  },
  {
    "name": "Bharuch",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Bharuch",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Zadeshwar"
    ],
    "pincodes": [
      "392001"
    ],
    "lat": 21.7051,
    "lng": 72.9959
  },
  {
    "name": "Bhavnagar",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Bhavnagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Waghawadi Road"
    ],
    "pincodes": [
      "364001"
    ],
    "lat": 21.7645,
    "lng": 72.1519
  },
  {
    "name": "Bhilai",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Durg",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civic Centre",
      "Supela"
    ],
    "pincodes": [
      "490006"
    ],
    "lat": 21.1938,
    "lng": 81.3509
  },
  {
    "name": "Bhilwara",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Bhilwara",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Shastri Nagar"
    ],
    "pincodes": [
      "311001"
    ],
    "lat": 25.3407,
    "lng": 74.6313
  },
  {
    "name": "Bhopal",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Bhopal",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Arera Colony",
      "MP Nagar"
    ],
    "pincodes": [
      "462001"
    ],
    "lat": 23.2599,
    "lng": 77.4126
  },
  {
    "name": "Bhubaneswar",
    "state": "Odisha",
    "code": "OD",
    "district": "Khordha",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Saheed Nagar",
      "Patia"
    ],
    "pincodes": [
      "751001",
      "751007"
    ],
    "lat": 20.2961,
    "lng": 85.8245
  },
  {
    "name": "Bhuj",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Kutch",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "370001"
    ],
    "lat": 23.242,
    "lng": 69.6669
  },
  {
    "name": "Bidar",
    "state": "Karnataka",
    "code": "KA",
    "district": "Bidar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Udgir Road"
    ],
    "pincodes": [
      "585401"
    ],
    "lat": 17.9104,
    "lng": 77.5199
  },
  {
    "name": "Bikaner",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Bikaner",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sadul Ganj"
    ],
    "pincodes": [
      "334001"
    ],
    "lat": 28.0229,
    "lng": 73.3119
  },
  {
    "name": "Bilaspur",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Bilaspur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Nehru Nagar"
    ],
    "pincodes": [
      "495001"
    ],
    "lat": 22.0797,
    "lng": 82.1409
  },
  {
    "name": "Bilaspur (HP)",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Bilaspur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Main Market"
    ],
    "pincodes": [
      "174001"
    ],
    "lat": 31.3413,
    "lng": 76.7628
  },
  {
    "name": "Bokaro Steel City",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Bokaro",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 4",
      "Chas"
    ],
    "pincodes": [
      "827004"
    ],
    "lat": 23.6693,
    "lng": 86.1511
  },
  {
    "name": "Bomdila",
    "state": "Arunachal Pradesh",
    "code": "AR",
    "district": "West Kameng",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Main Market"
    ],
    "pincodes": [
      "790001"
    ],
    "lat": 27.2646,
    "lng": 92.4243
  },
  {
    "name": "Bongaigaon",
    "state": "Assam",
    "code": "AS",
    "district": "Bongaigaon",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Chapaguri"
    ],
    "pincodes": [
      "783380"
    ],
    "lat": 26.4769,
    "lng": 90.5583
  },
  {
    "name": "Buxar",
    "state": "Bihar",
    "code": "BR",
    "district": "Buxar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "802101"
    ],
    "lat": 25.5647,
    "lng": 83.9777
  },
  {
    "name": "Car Nicobar",
    "state": "Andaman and Nicobar Islands",
    "code": "AN",
    "district": "Nicobar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Kakana"
    ],
    "pincodes": [
      "744301"
    ],
    "lat": 9.1667,
    "lng": 92.7833
  },
  {
    "name": "Chaibasa",
    "state": "Jharkhand",
    "code": "JH",
    "district": "West Singhbhum",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sadar Bazar"
    ],
    "pincodes": [
      "833201"
    ],
    "lat": 22.5513,
    "lng": 85.8038
  },
  {
    "name": "Chamba",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Chamba",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Chaugan"
    ],
    "pincodes": [
      "176310"
    ],
    "lat": 32.5534,
    "lng": 76.1258
  },
  {
    "name": "Champhai",
    "state": "Mizoram",
    "code": "MZ",
    "district": "Champhai",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vengthlang"
    ],
    "pincodes": [
      "796321"
    ],
    "lat": 23.4566,
    "lng": 93.3282
  },
  {
    "name": "Chandigarh",
    "state": "Chandigarh",
    "code": "CH",
    "district": "Chandigarh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 17",
      "Sector 22",
      "Sector 35"
    ],
    "pincodes": [
      "160017",
      "160022"
    ],
    "lat": 30.7333,
    "lng": 76.7794
  },
  {
    "name": "Chandrapur",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Chandrapur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "442401"
    ],
    "lat": 19.9615,
    "lng": 79.2961
  },
  {
    "name": "Chhapra",
    "state": "Bihar",
    "code": "BR",
    "district": "Saran",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bhagwan Bazar"
    ],
    "pincodes": [
      "841301"
    ],
    "lat": 25.7811,
    "lng": 84.7499
  },
  {
    "name": "Chhatrapati Sambhajinagar",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Chhatrapati Sambhajinagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "CIDCO"
    ],
    "pincodes": [
      "431001"
    ],
    "lat": 19.8762,
    "lng": 75.3433
  },
  {
    "name": "Chhindwara",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Chhindwara",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Parasia Road"
    ],
    "pincodes": [
      "480001"
    ],
    "lat": 22.0574,
    "lng": 78.9382
  },
  {
    "name": "Chittoor",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Chittoor",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Kattamanchi"
    ],
    "pincodes": [
      "517001"
    ],
    "lat": 13.2172,
    "lng": 79.1003
  },
  {
    "name": "Churachandpur",
    "state": "Manipur",
    "code": "MN",
    "district": "Churachandpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Lamka"
    ],
    "pincodes": [
      "795128"
    ],
    "lat": 24.3333,
    "lng": 93.6833
  },
  {
    "name": "Coimbatore",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Coimbatore",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "RS Puram",
      "Gandhipuram"
    ],
    "pincodes": [
      "641001"
    ],
    "lat": 11.0168,
    "lng": 76.9558
  },
  {
    "name": "Cooch Behar",
    "state": "West Bengal",
    "code": "WB",
    "district": "Cooch Behar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sagardighi"
    ],
    "pincodes": [
      "736101"
    ],
    "lat": 26.3452,
    "lng": 89.4482
  },
  {
    "name": "Cuttack",
    "state": "Odisha",
    "code": "OD",
    "district": "Cuttack",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Badambadi"
    ],
    "pincodes": [
      "753001"
    ],
    "lat": 20.4625,
    "lng": 85.883
  },
  {
    "name": "Daltonganj (Medininagar)",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Palamu",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Redma"
    ],
    "pincodes": [
      "822101"
    ],
    "lat": 24.0419,
    "lng": 84.0725
  },
  {
    "name": "Daman",
    "state": "Dadra and Nagar Haveli and Daman and Diu",
    "code": "DN",
    "district": "Daman",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Nani Daman"
    ],
    "pincodes": [
      "396210"
    ],
    "lat": 20.3974,
    "lng": 72.8328
  },
  {
    "name": "Darbhanga",
    "state": "Bihar",
    "code": "BR",
    "district": "Darbhanga",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Laheriasarai",
      "Tower Chowk"
    ],
    "pincodes": [
      "846004"
    ],
    "lat": 26.1542,
    "lng": 85.8918
  },
  {
    "name": "Davanagere",
    "state": "Karnataka",
    "code": "KA",
    "district": "Davanagere",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "PJ Extension"
    ],
    "pincodes": [
      "577001"
    ],
    "lat": 14.4644,
    "lng": 75.9218
  },
  {
    "name": "Dehradun",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Dehradun",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Rajpur Road",
      "Vasant Vihar"
    ],
    "pincodes": [
      "248001"
    ],
    "lat": 30.3165,
    "lng": 78.0322
  },
  {
    "name": "Deoghar",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Deoghar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Tower Chowk"
    ],
    "pincodes": [
      "814112"
    ],
    "lat": 24.4852,
    "lng": 86.6948
  },
  {
    "name": "Dewas",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Dewas",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "AB Road"
    ],
    "pincodes": [
      "455001"
    ],
    "lat": 22.9676,
    "lng": 76.0534
  },
  {
    "name": "Dhamtari",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Dhamtari",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ratnabandha"
    ],
    "pincodes": [
      "493773"
    ],
    "lat": 20.7072,
    "lng": 81.5498
  },
  {
    "name": "Dhanbad",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Dhanbad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bank More",
      "Saraidhela"
    ],
    "pincodes": [
      "826001"
    ],
    "lat": 23.7957,
    "lng": 86.4304
  },
  {
    "name": "Dharamshala",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Kangra",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "McLeod Ganj"
    ],
    "pincodes": [
      "176215"
    ],
    "lat": 32.219,
    "lng": 76.3234
  },
  {
    "name": "Dharmanagar",
    "state": "Tripura",
    "code": "TR",
    "district": "North Tripura",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "College Road"
    ],
    "pincodes": [
      "799250"
    ],
    "lat": 24.3667,
    "lng": 92.1667
  },
  {
    "name": "Dhubri",
    "state": "Assam",
    "code": "AS",
    "district": "Dhubri",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "GTB Road"
    ],
    "pincodes": [
      "783301"
    ],
    "lat": 26.0187,
    "lng": 89.9856
  },
  {
    "name": "Dhule",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Dhule",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Deopur"
    ],
    "pincodes": [
      "424001"
    ],
    "lat": 20.9042,
    "lng": 74.7749
  },
  {
    "name": "Dibrugarh",
    "state": "Assam",
    "code": "AS",
    "district": "Dibrugarh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Chowkidingee"
    ],
    "pincodes": [
      "786001"
    ],
    "lat": 27.4728,
    "lng": 94.912
  },
  {
    "name": "Dimapur",
    "state": "Nagaland",
    "code": "NL",
    "district": "Dimapur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Circular Road"
    ],
    "pincodes": [
      "797112"
    ],
    "lat": 25.9091,
    "lng": 93.7266
  },
  {
    "name": "Dindigul",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Dindigul",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "AMC Road"
    ],
    "pincodes": [
      "624001"
    ],
    "lat": 10.3673,
    "lng": 77.9803
  },
  {
    "name": "Diu",
    "state": "Dadra and Nagar Haveli and Daman and Diu",
    "code": "DN",
    "district": "Diu",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ghoghla"
    ],
    "pincodes": [
      "362520"
    ],
    "lat": 20.7144,
    "lng": 70.9874
  },
  {
    "name": "Dumka",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Dumka",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Tin Bazar"
    ],
    "pincodes": [
      "814101"
    ],
    "lat": 24.2685,
    "lng": 87.2486
  },
  {
    "name": "Durg",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Durg",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mohan Nagar"
    ],
    "pincodes": [
      "491001"
    ],
    "lat": 21.1904,
    "lng": 81.2849
  },
  {
    "name": "Durgapur",
    "state": "West Bengal",
    "code": "WB",
    "district": "Paschim Bardhaman",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "City Centre"
    ],
    "pincodes": [
      "713216"
    ],
    "lat": 23.5204,
    "lng": 87.3119
  },
  {
    "name": "Eluru",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Eluru",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Powerpet"
    ],
    "pincodes": [
      "534001"
    ],
    "lat": 16.7107,
    "lng": 81.0952
  },
  {
    "name": "Erode",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Erode",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Perundurai Road"
    ],
    "pincodes": [
      "638001"
    ],
    "lat": 11.341,
    "lng": 77.7172
  },
  {
    "name": "Faridabad",
    "state": "Haryana",
    "code": "HR",
    "district": "Faridabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 15",
      "NIT"
    ],
    "pincodes": [
      "121001"
    ],
    "lat": 28.4089,
    "lng": 77.3178
  },
  {
    "name": "Firozpur",
    "state": "Punjab",
    "code": "PB",
    "district": "Firozpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Cantt Road"
    ],
    "pincodes": [
      "152001"
    ],
    "lat": 30.9331,
    "lng": 74.6225
  },
  {
    "name": "Gandhinagar",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Gandhinagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 11",
      "Sector 21"
    ],
    "pincodes": [
      "382010"
    ],
    "lat": 23.2156,
    "lng": 72.6369
  },
  {
    "name": "Gangtok",
    "state": "Sikkim",
    "code": "SK",
    "district": "Gangtok",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "MG Marg",
      "Tadong"
    ],
    "pincodes": [
      "737101"
    ],
    "lat": 27.3314,
    "lng": 88.6138
  },
  {
    "name": "Gaya",
    "state": "Bihar",
    "code": "BR",
    "district": "Gaya",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines",
      "AP Colony"
    ],
    "pincodes": [
      "823001"
    ],
    "lat": 24.7914,
    "lng": 85.0002
  },
  {
    "name": "Ghaziabad",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Ghaziabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Indirapuram",
      "Raj Nagar"
    ],
    "pincodes": [
      "201001"
    ],
    "lat": 28.6692,
    "lng": 77.4538
  },
  {
    "name": "Giridih",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Giridih",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bada Chowk"
    ],
    "pincodes": [
      "815301"
    ],
    "lat": 24.1913,
    "lng": 86.3005
  },
  {
    "name": "Goalpara",
    "state": "Assam",
    "code": "AS",
    "district": "Goalpara",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bapuji Nagar"
    ],
    "pincodes": [
      "783101"
    ],
    "lat": 26.1642,
    "lng": 90.6252
  },
  {
    "name": "Gorakhpur",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Gorakhpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Golghar"
    ],
    "pincodes": [
      "273001"
    ],
    "lat": 26.7606,
    "lng": 83.3732
  },
  {
    "name": "Guntur",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Guntur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Brodipet",
      "Arundelpet"
    ],
    "pincodes": [
      "522002"
    ],
    "lat": 16.3067,
    "lng": 80.4365
  },
  {
    "name": "Gurugram",
    "state": "Haryana",
    "code": "HR",
    "district": "Gurugram",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "DLF Phase 4",
      "Sector 14"
    ],
    "pincodes": [
      "122001",
      "122002"
    ],
    "lat": 28.4595,
    "lng": 77.0266
  },
  {
    "name": "Guwahati",
    "state": "Assam",
    "code": "AS",
    "district": "Kamrup Metropolitan",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "GS Road",
      "Dispur",
      "Beltola"
    ],
    "pincodes": [
      "781001",
      "781005"
    ],
    "lat": 26.1445,
    "lng": 91.7362
  },
  {
    "name": "Gwalior",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Gwalior",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "City Centre",
      "Lashkar"
    ],
    "pincodes": [
      "474001"
    ],
    "lat": 26.2183,
    "lng": 78.1828
  },
  {
    "name": "Gyalshing",
    "state": "Sikkim",
    "code": "SK",
    "district": "Gyalshing",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gyalshing Bazar"
    ],
    "pincodes": [
      "737111"
    ],
    "lat": 27.2895,
    "lng": 88.2577
  },
  {
    "name": "Hajipur",
    "state": "Bihar",
    "code": "BR",
    "district": "Vaishali",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "844101"
    ],
    "lat": 25.6858,
    "lng": 85.2089
  },
  {
    "name": "Haldwani",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Nainital",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Nainital Road"
    ],
    "pincodes": [
      "263139"
    ],
    "lat": 29.2183,
    "lng": 79.513
  },
  {
    "name": "Hamirpur (HP)",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Hamirpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gandhi Chowk"
    ],
    "pincodes": [
      "177001"
    ],
    "lat": 31.6862,
    "lng": 76.5213
  },
  {
    "name": "Haridwar",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Haridwar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ranipur More"
    ],
    "pincodes": [
      "249401"
    ],
    "lat": 29.9457,
    "lng": 78.1642
  },
  {
    "name": "Hassan",
    "state": "Karnataka",
    "code": "KA",
    "district": "Hassan",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "BM Road"
    ],
    "pincodes": [
      "573201"
    ],
    "lat": 13.0033,
    "lng": 76.1004
  },
  {
    "name": "Hazaribagh",
    "state": "Jharkhand",
    "code": "JH",
    "district": "Hazaribagh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Main Road"
    ],
    "pincodes": [
      "825301"
    ],
    "lat": 23.9925,
    "lng": 85.3637
  },
  {
    "name": "Hisar",
    "state": "Haryana",
    "code": "HR",
    "district": "Hisar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Urban Estate"
    ],
    "pincodes": [
      "125001"
    ],
    "lat": 29.1492,
    "lng": 75.7217
  },
  {
    "name": "Hoshiarpur",
    "state": "Punjab",
    "code": "PB",
    "district": "Hoshiarpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Model Town"
    ],
    "pincodes": [
      "146001"
    ],
    "lat": 31.5143,
    "lng": 75.9115
  },
  {
    "name": "Howrah",
    "state": "West Bengal",
    "code": "WB",
    "district": "Howrah",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Shibpur"
    ],
    "pincodes": [
      "711101"
    ],
    "lat": 22.5958,
    "lng": 88.2636
  },
  {
    "name": "Hubballi-Dharwad",
    "state": "Karnataka",
    "code": "KA",
    "district": "Dharwad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vidyanagar"
    ],
    "pincodes": [
      "580021"
    ],
    "lat": 15.3647,
    "lng": 75.124
  },
  {
    "name": "Imphal",
    "state": "Manipur",
    "code": "MN",
    "district": "Imphal West",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Thangal Bazar"
    ],
    "pincodes": [
      "795001"
    ],
    "lat": 24.817,
    "lng": 93.9368
  },
  {
    "name": "Indore",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Indore",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vijay Nagar",
      "Palasia"
    ],
    "pincodes": [
      "452001",
      "452010"
    ],
    "lat": 22.7196,
    "lng": 75.8577
  },
  {
    "name": "Itanagar",
    "state": "Arunachal Pradesh",
    "code": "AR",
    "district": "Papum Pare",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Naharlagun",
      "Ganga Market"
    ],
    "pincodes": [
      "791111"
    ],
    "lat": 27.0844,
    "lng": 93.6053
  },
  {
    "name": "Jabalpur",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Jabalpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Napier Town"
    ],
    "pincodes": [
      "482001"
    ],
    "lat": 23.1815,
    "lng": 79.9864
  },
  {
    "name": "Jagdalpur",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Bastar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Dharampura"
    ],
    "pincodes": [
      "494001"
    ],
    "lat": 19.0785,
    "lng": 82.0218
  },
  {
    "name": "Jaisalmer",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Jaisalmer",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Hanuman Chauraha"
    ],
    "pincodes": [
      "345001"
    ],
    "lat": 26.9157,
    "lng": 70.9083
  },
  {
    "name": "Jalandhar",
    "state": "Punjab",
    "code": "PB",
    "district": "Jalandhar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Model Town"
    ],
    "pincodes": [
      "144001"
    ],
    "lat": 31.326,
    "lng": 75.5762
  },
  {
    "name": "Jalgaon",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Jalgaon",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Navi Peth"
    ],
    "pincodes": [
      "425001"
    ],
    "lat": 21.0077,
    "lng": 75.5626
  },
  {
    "name": "Jalpaiguri",
    "state": "West Bengal",
    "code": "WB",
    "district": "Jalpaiguri",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "735101"
    ],
    "lat": 26.5435,
    "lng": 88.7205
  },
  {
    "name": "Jammu",
    "state": "Jammu and Kashmir",
    "code": "JK",
    "district": "Jammu",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gandhi Nagar"
    ],
    "pincodes": [
      "180001",
      "180004"
    ],
    "lat": 32.7266,
    "lng": 74.857
  },
  {
    "name": "Jamnagar",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Jamnagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Patel Colony"
    ],
    "pincodes": [
      "361001"
    ],
    "lat": 22.4707,
    "lng": 70.0577
  },
  {
    "name": "Jamshedpur",
    "state": "Jharkhand",
    "code": "JH",
    "district": "East Singhbhum",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bistupur",
      "Sakchi"
    ],
    "pincodes": [
      "831001"
    ],
    "lat": 22.8046,
    "lng": 86.2029
  },
  {
    "name": "Jehanabad",
    "state": "Bihar",
    "code": "BR",
    "district": "Jehanabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Court Area"
    ],
    "pincodes": [
      "804408"
    ],
    "lat": 25.2135,
    "lng": 84.9882
  },
  {
    "name": "Jhansi",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Jhansi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "284001"
    ],
    "lat": 25.4484,
    "lng": 78.5685
  },
  {
    "name": "Jodhpur",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Jodhpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sardarpura",
      "Shastri Nagar"
    ],
    "pincodes": [
      "342001"
    ],
    "lat": 26.2389,
    "lng": 73.0243
  },
  {
    "name": "Jorhat",
    "state": "Assam",
    "code": "AS",
    "district": "Jorhat",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gar-Ali"
    ],
    "pincodes": [
      "785001"
    ],
    "lat": 26.7509,
    "lng": 94.2037
  },
  {
    "name": "Jowai",
    "state": "Meghalaya",
    "code": "ML",
    "district": "West Jaintia Hills",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Iawmusiang"
    ],
    "pincodes": [
      "793150"
    ],
    "lat": 25.4509,
    "lng": 92.2089
  },
  {
    "name": "Junagadh",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Junagadh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Moti Baug"
    ],
    "pincodes": [
      "362001"
    ],
    "lat": 21.5222,
    "lng": 70.4579
  },
  {
    "name": "Kadapa",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "YSR",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Seven Roads"
    ],
    "pincodes": [
      "516001"
    ],
    "lat": 14.4673,
    "lng": 78.8242
  },
  {
    "name": "Kakinada",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Kakinada",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Suryaraopeta"
    ],
    "pincodes": [
      "533001"
    ],
    "lat": 16.9891,
    "lng": 82.2475
  },
  {
    "name": "Kalaburagi",
    "state": "Karnataka",
    "code": "KA",
    "district": "Kalaburagi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Super Market"
    ],
    "pincodes": [
      "585101"
    ],
    "lat": 17.3297,
    "lng": 76.8343
  },
  {
    "name": "Kannur",
    "state": "Kerala",
    "code": "KL",
    "district": "Kannur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Thavakkara"
    ],
    "pincodes": [
      "670001"
    ],
    "lat": 11.8745,
    "lng": 75.3704
  },
  {
    "name": "Kanpur",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Kanpur Nagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Swaroop Nagar",
      "Kakadeo"
    ],
    "pincodes": [
      "208001"
    ],
    "lat": 26.4499,
    "lng": 80.3319
  },
  {
    "name": "Karaikal",
    "state": "Puducherry",
    "code": "PY",
    "district": "Karaikal",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bharathiar Road"
    ],
    "pincodes": [
      "609602"
    ],
    "lat": 10.9254,
    "lng": 79.838
  },
  {
    "name": "Kargil",
    "state": "Ladakh",
    "code": "LA",
    "district": "Kargil",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Main Market"
    ],
    "pincodes": [
      "194103"
    ],
    "lat": 34.5539,
    "lng": 76.1349
  },
  {
    "name": "Karimganj",
    "state": "Assam",
    "code": "AS",
    "district": "Sribhumi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "788710"
    ],
    "lat": 24.869,
    "lng": 92.3574
  },
  {
    "name": "Karimnagar",
    "state": "Telangana",
    "code": "TG",
    "district": "Karimnagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mankamma Thota"
    ],
    "pincodes": [
      "505001"
    ],
    "lat": 18.4386,
    "lng": 79.1288
  },
  {
    "name": "Karnal",
    "state": "Haryana",
    "code": "HR",
    "district": "Karnal",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 12"
    ],
    "pincodes": [
      "132001"
    ],
    "lat": 29.6857,
    "lng": 76.9905
  },
  {
    "name": "Kasaragod",
    "state": "Kerala",
    "code": "KL",
    "district": "Kasaragod",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "MG Road"
    ],
    "pincodes": [
      "671121"
    ],
    "lat": 12.4996,
    "lng": 74.9869
  },
  {
    "name": "Kathua",
    "state": "Jammu and Kashmir",
    "code": "JK",
    "district": "Kathua",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mukherjee Chowk"
    ],
    "pincodes": [
      "184101"
    ],
    "lat": 32.3865,
    "lng": 75.5173
  },
  {
    "name": "Katihar",
    "state": "Bihar",
    "code": "BR",
    "district": "Katihar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mirchaibari"
    ],
    "pincodes": [
      "854105"
    ],
    "lat": 25.5394,
    "lng": 87.5678
  },
  {
    "name": "Katni",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Katni",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "483501"
    ],
    "lat": 23.8343,
    "lng": 80.3894
  },
  {
    "name": "Kavaratti",
    "state": "Lakshadweep",
    "code": "LD",
    "district": "Lakshadweep",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Kavaratti Island"
    ],
    "pincodes": [
      "682555"
    ],
    "lat": 10.5667,
    "lng": 72.6417
  },
  {
    "name": "Khammam",
    "state": "Telangana",
    "code": "TG",
    "district": "Khammam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Wyra Road"
    ],
    "pincodes": [
      "507001"
    ],
    "lat": 17.2473,
    "lng": 80.1514
  },
  {
    "name": "Khandwa",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Khandwa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bombay Bazar"
    ],
    "pincodes": [
      "450001"
    ],
    "lat": 21.8247,
    "lng": 76.3526
  },
  {
    "name": "Kharagpur",
    "state": "West Bengal",
    "code": "WB",
    "district": "Paschim Medinipur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "IIT Area"
    ],
    "pincodes": [
      "721302"
    ],
    "lat": 22.346,
    "lng": 87.232
  },
  {
    "name": "Kishanganj",
    "state": "Bihar",
    "code": "BR",
    "district": "Kishanganj",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Subhashpally"
    ],
    "pincodes": [
      "855107"
    ],
    "lat": 26.103,
    "lng": 87.9436
  },
  {
    "name": "Kochi",
    "state": "Kerala",
    "code": "KL",
    "district": "Ernakulam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Edappally",
      "Kakkanad"
    ],
    "pincodes": [
      "682001",
      "682024"
    ],
    "lat": 9.9312,
    "lng": 76.2673
  },
  {
    "name": "Kohima",
    "state": "Nagaland",
    "code": "NL",
    "district": "Kohima",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "PR Hill"
    ],
    "pincodes": [
      "797001"
    ],
    "lat": 25.6751,
    "lng": 94.1086
  },
  {
    "name": "Kolhapur",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Kolhapur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Rajarampuri"
    ],
    "pincodes": [
      "416001"
    ],
    "lat": 16.705,
    "lng": 74.2433
  },
  {
    "name": "Kollam",
    "state": "Kerala",
    "code": "KL",
    "district": "Kollam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Chinnakada"
    ],
    "pincodes": [
      "691001"
    ],
    "lat": 8.8932,
    "lng": 76.6141
  },
  {
    "name": "Koraput",
    "state": "Odisha",
    "code": "OD",
    "district": "Koraput",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Main Road"
    ],
    "pincodes": [
      "764020"
    ],
    "lat": 18.8135,
    "lng": 82.7123
  },
  {
    "name": "Korba",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Korba",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "TP Nagar"
    ],
    "pincodes": [
      "495677"
    ],
    "lat": 22.3595,
    "lng": 82.7501
  },
  {
    "name": "Kota",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Kota",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Talwandi",
      "Vigyan Nagar"
    ],
    "pincodes": [
      "324005"
    ],
    "lat": 25.2138,
    "lng": 75.8648
  },
  {
    "name": "Kottayam",
    "state": "Kerala",
    "code": "KL",
    "district": "Kottayam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Baker Junction"
    ],
    "pincodes": [
      "686001"
    ],
    "lat": 9.5916,
    "lng": 76.5222
  },
  {
    "name": "Kozhikode",
    "state": "Kerala",
    "code": "KL",
    "district": "Kozhikode",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mavoor Road"
    ],
    "pincodes": [
      "673001"
    ],
    "lat": 11.2588,
    "lng": 75.7804
  },
  {
    "name": "Krishnanagar",
    "state": "West Bengal",
    "code": "WB",
    "district": "Nadia",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "High Street"
    ],
    "pincodes": [
      "741101"
    ],
    "lat": 23.4013,
    "lng": 88.502
  },
  {
    "name": "Kullu",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Kullu",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Dhalpur"
    ],
    "pincodes": [
      "175101"
    ],
    "lat": 31.9579,
    "lng": 77.1095
  },
  {
    "name": "Kurnool",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Kurnool",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Camp Area"
    ],
    "pincodes": [
      "518001"
    ],
    "lat": 15.8281,
    "lng": 78.0373
  },
  {
    "name": "Kurukshetra",
    "state": "Haryana",
    "code": "HR",
    "district": "Kurukshetra",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 13"
    ],
    "pincodes": [
      "136118"
    ],
    "lat": 29.9695,
    "lng": 76.8783
  },
  {
    "name": "Latur",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Latur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Barshi Road"
    ],
    "pincodes": [
      "413512"
    ],
    "lat": 18.4088,
    "lng": 76.5604
  },
  {
    "name": "Leh",
    "state": "Ladakh",
    "code": "LA",
    "district": "Leh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Main Bazar",
      "Changspa"
    ],
    "pincodes": [
      "194101"
    ],
    "lat": 34.1526,
    "lng": 77.5771
  },
  {
    "name": "Ludhiana",
    "state": "Punjab",
    "code": "PB",
    "district": "Ludhiana",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sarabha Nagar",
      "Model Town"
    ],
    "pincodes": [
      "141001"
    ],
    "lat": 30.901,
    "lng": 75.8573
  },
  {
    "name": "Lunglei",
    "state": "Mizoram",
    "code": "MZ",
    "district": "Lunglei",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Venglai"
    ],
    "pincodes": [
      "796701"
    ],
    "lat": 22.8671,
    "lng": 92.7655
  },
  {
    "name": "Machilipatnam",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Krishna",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Chilakalapudi"
    ],
    "pincodes": [
      "521001"
    ],
    "lat": 16.1875,
    "lng": 81.1389
  },
  {
    "name": "Madhubani",
    "state": "Bihar",
    "code": "BR",
    "district": "Madhubani",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "847211"
    ],
    "lat": 26.3484,
    "lng": 86.0712
  },
  {
    "name": "Madurai",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Madurai",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "KK Nagar",
      "Anna Nagar"
    ],
    "pincodes": [
      "625001"
    ],
    "lat": 9.9252,
    "lng": 78.1198
  },
  {
    "name": "Mahbubnagar",
    "state": "Telangana",
    "code": "TG",
    "district": "Mahbubnagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Clock Tower"
    ],
    "pincodes": [
      "509001"
    ],
    "lat": 16.7488,
    "lng": 78.0035
  },
  {
    "name": "Malappuram",
    "state": "Kerala",
    "code": "KL",
    "district": "Malappuram",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Down Hill"
    ],
    "pincodes": [
      "676505"
    ],
    "lat": 11.051,
    "lng": 76.0711
  },
  {
    "name": "Malda",
    "state": "West Bengal",
    "code": "WB",
    "district": "Malda",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "English Bazar"
    ],
    "pincodes": [
      "732101"
    ],
    "lat": 25.0108,
    "lng": 88.1411
  },
  {
    "name": "Mandi",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Mandi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Indira Market"
    ],
    "pincodes": [
      "175001"
    ],
    "lat": 31.7087,
    "lng": 76.932
  },
  {
    "name": "Mangaluru",
    "state": "Karnataka",
    "code": "KA",
    "district": "Dakshina Kannada",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Hampankatta"
    ],
    "pincodes": [
      "575001"
    ],
    "lat": 12.9141,
    "lng": 74.856
  },
  {
    "name": "Mapusa",
    "state": "Goa",
    "code": "GA",
    "district": "North Goa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Khorlim"
    ],
    "pincodes": [
      "403507"
    ],
    "lat": 15.5915,
    "lng": 73.809
  },
  {
    "name": "Margao",
    "state": "Goa",
    "code": "GA",
    "district": "South Goa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Fatorda",
      "Aquem"
    ],
    "pincodes": [
      "403601"
    ],
    "lat": 15.2832,
    "lng": 73.9862
  },
  {
    "name": "Mathura",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Mathura",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Dampier Nagar"
    ],
    "pincodes": [
      "281001"
    ],
    "lat": 27.4924,
    "lng": 77.6737
  },
  {
    "name": "Mayabunder",
    "state": "Andaman and Nicobar Islands",
    "code": "AN",
    "district": "North and Middle Andaman",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Webi"
    ],
    "pincodes": [
      "744204"
    ],
    "lat": 12.9225,
    "lng": 92.8994
  },
  {
    "name": "Meerut",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Meerut",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Shastri Nagar"
    ],
    "pincodes": [
      "250001"
    ],
    "lat": 28.9845,
    "lng": 77.7064
  },
  {
    "name": "Mehsana",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Mehsana",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Modhera Road"
    ],
    "pincodes": [
      "384001"
    ],
    "lat": 23.588,
    "lng": 72.3693
  },
  {
    "name": "Moga",
    "state": "Punjab",
    "code": "PB",
    "district": "Moga",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "GT Road"
    ],
    "pincodes": [
      "142001"
    ],
    "lat": 30.823,
    "lng": 75.1734
  },
  {
    "name": "Mohali",
    "state": "Punjab",
    "code": "PB",
    "district": "SAS Nagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Phase 7"
    ],
    "pincodes": [
      "160062"
    ],
    "lat": 30.7046,
    "lng": 76.7179
  },
  {
    "name": "Mokokchung",
    "state": "Nagaland",
    "code": "NL",
    "district": "Mokokchung",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Town Hall"
    ],
    "pincodes": [
      "798601"
    ],
    "lat": 26.322,
    "lng": 94.5137
  },
  {
    "name": "Moradabad",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Moradabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "244001"
    ],
    "lat": 28.8386,
    "lng": 78.7733
  },
  {
    "name": "Motihari",
    "state": "Bihar",
    "code": "BR",
    "district": "East Champaran",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Chandmari"
    ],
    "pincodes": [
      "845401"
    ],
    "lat": 26.6486,
    "lng": 84.9169
  },
  {
    "name": "Munger",
    "state": "Bihar",
    "code": "BR",
    "district": "Munger",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Fort Area"
    ],
    "pincodes": [
      "811201"
    ],
    "lat": 25.3708,
    "lng": 86.4734
  },
  {
    "name": "Muzaffarnagar",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Muzaffarnagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "New Mandi"
    ],
    "pincodes": [
      "251001"
    ],
    "lat": 29.4727,
    "lng": 77.7085
  },
  {
    "name": "Muzaffarpur",
    "state": "Bihar",
    "code": "BR",
    "district": "Muzaffarpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mithanpura",
      "Kalyani"
    ],
    "pincodes": [
      "842001"
    ],
    "lat": 26.1209,
    "lng": 85.3647
  },
  {
    "name": "Mysuru",
    "state": "Karnataka",
    "code": "KA",
    "district": "Mysuru",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vijayanagar",
      "Gokulam"
    ],
    "pincodes": [
      "570001",
      "570017"
    ],
    "lat": 12.2958,
    "lng": 76.6394
  },
  {
    "name": "Nadiad",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Kheda",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "College Road"
    ],
    "pincodes": [
      "387001"
    ],
    "lat": 22.6916,
    "lng": 72.8634
  },
  {
    "name": "Nagaon",
    "state": "Assam",
    "code": "AS",
    "district": "Nagaon",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Haibargaon"
    ],
    "pincodes": [
      "782001"
    ],
    "lat": 26.3464,
    "lng": 92.684
  },
  {
    "name": "Nagercoil",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Kanyakumari",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vadasery"
    ],
    "pincodes": [
      "629001"
    ],
    "lat": 8.1833,
    "lng": 77.4119
  },
  {
    "name": "Nagpur",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Nagpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Dharampeth",
      "Sitabuldi"
    ],
    "pincodes": [
      "440001",
      "440010"
    ],
    "lat": 21.1458,
    "lng": 79.0882
  },
  {
    "name": "Nahan",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Sirmaur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mall Road"
    ],
    "pincodes": [
      "173001"
    ],
    "lat": 30.5597,
    "lng": 77.2958
  },
  {
    "name": "Nalanda (Bihar Sharif)",
    "state": "Bihar",
    "code": "BR",
    "district": "Nalanda",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Hospital More"
    ],
    "pincodes": [
      "803101"
    ],
    "lat": 25.1982,
    "lng": 85.5149
  },
  {
    "name": "Nalgonda",
    "state": "Telangana",
    "code": "TG",
    "district": "Nalgonda",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Prakasham Bazar"
    ],
    "pincodes": [
      "508001"
    ],
    "lat": 17.0575,
    "lng": 79.269
  },
  {
    "name": "Namchi",
    "state": "Sikkim",
    "code": "SK",
    "district": "Namchi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Central Park"
    ],
    "pincodes": [
      "737126"
    ],
    "lat": 27.167,
    "lng": 88.3639
  },
  {
    "name": "Nanded",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Nanded",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vazirabad"
    ],
    "pincodes": [
      "431601"
    ],
    "lat": 19.1383,
    "lng": 77.321
  },
  {
    "name": "Nashik",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Nashik",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "College Road",
      "Panchavati"
    ],
    "pincodes": [
      "422001"
    ],
    "lat": 19.9975,
    "lng": 73.7898
  },
  {
    "name": "Navsari",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Navsari",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Lunsikui"
    ],
    "pincodes": [
      "396445"
    ],
    "lat": 20.9467,
    "lng": 72.952
  },
  {
    "name": "Nawada",
    "state": "Bihar",
    "code": "BR",
    "district": "Nawada",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "805110"
    ],
    "lat": 24.8867,
    "lng": 85.5432
  },
  {
    "name": "Nellore",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "SPSR Nellore",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Magunta Layout"
    ],
    "pincodes": [
      "524001"
    ],
    "lat": 14.4426,
    "lng": 79.9865
  },
  {
    "name": "Nizamabad",
    "state": "Telangana",
    "code": "TG",
    "district": "Nizamabad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Khaleelwadi"
    ],
    "pincodes": [
      "503001"
    ],
    "lat": 18.6725,
    "lng": 78.0941
  },
  {
    "name": "Noida",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Gautam Buddha Nagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 18",
      "Sector 62"
    ],
    "pincodes": [
      "201301"
    ],
    "lat": 28.5355,
    "lng": 77.391
  },
  {
    "name": "Ongole",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Prakasam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Trunk Road"
    ],
    "pincodes": [
      "523001"
    ],
    "lat": 15.5057,
    "lng": 80.0499
  },
  {
    "name": "Palakkad",
    "state": "Kerala",
    "code": "KL",
    "district": "Palakkad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Robinson Road"
    ],
    "pincodes": [
      "678001"
    ],
    "lat": 10.7867,
    "lng": 76.6548
  },
  {
    "name": "Pali",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Pali",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Suraj Pole"
    ],
    "pincodes": [
      "306401"
    ],
    "lat": 25.7711,
    "lng": 73.3234
  },
  {
    "name": "Panaji",
    "state": "Goa",
    "code": "GA",
    "district": "North Goa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Miramar",
      "Dona Paula"
    ],
    "pincodes": [
      "403001"
    ],
    "lat": 15.4909,
    "lng": 73.8278
  },
  {
    "name": "Panchkula",
    "state": "Haryana",
    "code": "HR",
    "district": "Panchkula",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 5"
    ],
    "pincodes": [
      "134109"
    ],
    "lat": 30.6942,
    "lng": 76.8606
  },
  {
    "name": "Panipat",
    "state": "Haryana",
    "code": "HR",
    "district": "Panipat",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Model Town"
    ],
    "pincodes": [
      "132103"
    ],
    "lat": 29.3909,
    "lng": 76.9635
  },
  {
    "name": "Pasighat",
    "state": "Arunachal Pradesh",
    "code": "AR",
    "district": "East Siang",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "GTC"
    ],
    "pincodes": [
      "791102"
    ],
    "lat": 28.066,
    "lng": 95.326
  },
  {
    "name": "Pathanamthitta",
    "state": "Kerala",
    "code": "KL",
    "district": "Pathanamthitta",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ring Road"
    ],
    "pincodes": [
      "689645"
    ],
    "lat": 9.2648,
    "lng": 76.787
  },
  {
    "name": "Pathankot",
    "state": "Punjab",
    "code": "PB",
    "district": "Pathankot",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Dalhousie Road"
    ],
    "pincodes": [
      "145001"
    ],
    "lat": 32.2643,
    "lng": 75.6421
  },
  {
    "name": "Patiala",
    "state": "Punjab",
    "code": "PB",
    "district": "Patiala",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Leela Bhawan"
    ],
    "pincodes": [
      "147001"
    ],
    "lat": 30.3398,
    "lng": 76.3869
  },
  {
    "name": "Pithoragarh",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Pithoragarh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Siltham"
    ],
    "pincodes": [
      "262501"
    ],
    "lat": 29.5829,
    "lng": 80.2182
  },
  {
    "name": "Porbandar",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Porbandar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sudama Chowk"
    ],
    "pincodes": [
      "360575"
    ],
    "lat": 21.6417,
    "lng": 69.6293
  },
  {
    "name": "Prayagraj",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Prayagraj",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines",
      "Katra"
    ],
    "pincodes": [
      "211001"
    ],
    "lat": 25.4358,
    "lng": 81.8463
  },
  {
    "name": "Puducherry",
    "state": "Puducherry",
    "code": "PY",
    "district": "Puducherry",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "White Town",
      "Lawspet"
    ],
    "pincodes": [
      "605001"
    ],
    "lat": 11.9416,
    "lng": 79.8083
  },
  {
    "name": "Puri",
    "state": "Odisha",
    "code": "OD",
    "district": "Puri",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Grand Road"
    ],
    "pincodes": [
      "752001"
    ],
    "lat": 19.8135,
    "lng": 85.8312
  },
  {
    "name": "Purnia",
    "state": "Bihar",
    "code": "BR",
    "district": "Purnia",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Line Bazar"
    ],
    "pincodes": [
      "854301"
    ],
    "lat": 25.7771,
    "lng": 87.4753
  },
  {
    "name": "Raichur",
    "state": "Karnataka",
    "code": "KA",
    "district": "Raichur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "584101"
    ],
    "lat": 16.212,
    "lng": 77.3439
  },
  {
    "name": "Raigarh",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Raigarh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Kelo Vihar"
    ],
    "pincodes": [
      "496001"
    ],
    "lat": 21.8974,
    "lng": 83.395
  },
  {
    "name": "Raipur",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Raipur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Shankar Nagar",
      "Civil Lines"
    ],
    "pincodes": [
      "492001"
    ],
    "lat": 21.2514,
    "lng": 81.6296
  },
  {
    "name": "Rajahmundry",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "East Godavari",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Danavaipeta"
    ],
    "pincodes": [
      "533101"
    ],
    "lat": 17.0005,
    "lng": 81.804
  },
  {
    "name": "Rajkot",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Rajkot",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Kalawad Road"
    ],
    "pincodes": [
      "360001"
    ],
    "lat": 22.3039,
    "lng": 70.8022
  },
  {
    "name": "Rajnandgaon",
    "state": "Chhattisgarh",
    "code": "CG",
    "district": "Rajnandgaon",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Kamla College Road"
    ],
    "pincodes": [
      "491441"
    ],
    "lat": 21.0972,
    "lng": 81.031
  },
  {
    "name": "Ratlam",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Ratlam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Road"
    ],
    "pincodes": [
      "457001"
    ],
    "lat": 23.3315,
    "lng": 75.0367
  },
  {
    "name": "Ratnagiri",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Ratnagiri",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Maruti Mandir"
    ],
    "pincodes": [
      "415612"
    ],
    "lat": 16.9902,
    "lng": 73.312
  },
  {
    "name": "Rewa",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Rewa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "486001"
    ],
    "lat": 24.5362,
    "lng": 81.3037
  },
  {
    "name": "Rishikesh",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Dehradun",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "AIIMS Road"
    ],
    "pincodes": [
      "249201"
    ],
    "lat": 30.0869,
    "lng": 78.2676
  },
  {
    "name": "Rohtak",
    "state": "Haryana",
    "code": "HR",
    "district": "Rohtak",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Model Town"
    ],
    "pincodes": [
      "124001"
    ],
    "lat": 28.8955,
    "lng": 76.6066
  },
  {
    "name": "Roorkee",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Haridwar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "247667"
    ],
    "lat": 29.8543,
    "lng": 77.888
  },
  {
    "name": "Rourkela",
    "state": "Odisha",
    "code": "OD",
    "district": "Sundargarh",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Township"
    ],
    "pincodes": [
      "769004"
    ],
    "lat": 22.2604,
    "lng": 84.8536
  },
  {
    "name": "Rudrapur",
    "state": "Uttarakhand",
    "code": "UK",
    "district": "Udham Singh Nagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Awas Vikas"
    ],
    "pincodes": [
      "263153"
    ],
    "lat": 28.9875,
    "lng": 79.4141
  },
  {
    "name": "Sagar",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Sagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Civil Lines"
    ],
    "pincodes": [
      "470001"
    ],
    "lat": 23.8388,
    "lng": 78.7378
  },
  {
    "name": "Saharanpur",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Saharanpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Court Road"
    ],
    "pincodes": [
      "247001"
    ],
    "lat": 29.968,
    "lng": 77.5552
  },
  {
    "name": "Saharsa",
    "state": "Bihar",
    "code": "BR",
    "district": "Saharsa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Shankar Chowk"
    ],
    "pincodes": [
      "852201"
    ],
    "lat": 25.8758,
    "lng": 86.5964
  },
  {
    "name": "Salem",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Salem",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Fairlands"
    ],
    "pincodes": [
      "636001"
    ],
    "lat": 11.6643,
    "lng": 78.146
  },
  {
    "name": "Samastipur",
    "state": "Bihar",
    "code": "BR",
    "district": "Samastipur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Kashipur"
    ],
    "pincodes": [
      "848101"
    ],
    "lat": 25.8629,
    "lng": 85.781
  },
  {
    "name": "Sambalpur",
    "state": "Odisha",
    "code": "OD",
    "district": "Sambalpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ainthapali"
    ],
    "pincodes": [
      "768001"
    ],
    "lat": 21.4669,
    "lng": 83.9812
  },
  {
    "name": "Sangli",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Sangli",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Vishrambag"
    ],
    "pincodes": [
      "416416"
    ],
    "lat": 16.8524,
    "lng": 74.5815
  },
  {
    "name": "Sasaram",
    "state": "Bihar",
    "code": "BR",
    "district": "Rohtas",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "GT Road"
    ],
    "pincodes": [
      "821115"
    ],
    "lat": 24.948,
    "lng": 84.017
  },
  {
    "name": "Satara",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Satara",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Powai Naka"
    ],
    "pincodes": [
      "415001"
    ],
    "lat": 17.6805,
    "lng": 74.0183
  },
  {
    "name": "Satna",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Satna",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Rewa Road"
    ],
    "pincodes": [
      "485001"
    ],
    "lat": 24.6005,
    "lng": 80.8322
  },
  {
    "name": "Shillong",
    "state": "Meghalaya",
    "code": "ML",
    "district": "East Khasi Hills",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Laitumkhrah",
      "Police Bazar"
    ],
    "pincodes": [
      "793001"
    ],
    "lat": 25.5788,
    "lng": 91.8933
  },
  {
    "name": "Shimla",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Shimla",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mall Road",
      "Sanjauli"
    ],
    "pincodes": [
      "171001"
    ],
    "lat": 31.1048,
    "lng": 77.1734
  },
  {
    "name": "Shivamogga",
    "state": "Karnataka",
    "code": "KA",
    "district": "Shivamogga",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Gopala"
    ],
    "pincodes": [
      "577201"
    ],
    "lat": 13.9299,
    "lng": 75.5681
  },
  {
    "name": "Sikar",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Sikar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Reengus",
      "Piprali Road"
    ],
    "pincodes": [
      "332001",
      "332404"
    ],
    "lat": 27.6094,
    "lng": 75.1398
  },
  {
    "name": "Silchar",
    "state": "Assam",
    "code": "AS",
    "district": "Cachar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Tarapur",
      "Rangirkhari"
    ],
    "pincodes": [
      "788001"
    ],
    "lat": 24.8333,
    "lng": 92.7789
  },
  {
    "name": "Siliguri",
    "state": "West Bengal",
    "code": "WB",
    "district": "Darjeeling",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sevoke Road"
    ],
    "pincodes": [
      "734001"
    ],
    "lat": 26.7271,
    "lng": 88.3953
  },
  {
    "name": "Silvassa",
    "state": "Dadra and Nagar Haveli and Daman and Diu",
    "code": "DN",
    "district": "Dadra and Nagar Haveli",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Amli"
    ],
    "pincodes": [
      "396230"
    ],
    "lat": 20.2737,
    "lng": 73.0192
  },
  {
    "name": "Sirsa",
    "state": "Haryana",
    "code": "HR",
    "district": "Sirsa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "HUDA Sector 20"
    ],
    "pincodes": [
      "125055"
    ],
    "lat": 29.5321,
    "lng": 75.0318
  },
  {
    "name": "Sitamarhi",
    "state": "Bihar",
    "code": "BR",
    "district": "Sitamarhi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Dumra"
    ],
    "pincodes": [
      "843302"
    ],
    "lat": 26.5934,
    "lng": 85.4906
  },
  {
    "name": "Sivasagar",
    "state": "Assam",
    "code": "AS",
    "district": "Sivasagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Station Chariali"
    ],
    "pincodes": [
      "785640"
    ],
    "lat": 26.9826,
    "lng": 94.6425
  },
  {
    "name": "Siwan",
    "state": "Bihar",
    "code": "BR",
    "district": "Siwan",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Babunia Road"
    ],
    "pincodes": [
      "841226"
    ],
    "lat": 26.2243,
    "lng": 84.36
  },
  {
    "name": "Solan",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Solan",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mall Road"
    ],
    "pincodes": [
      "173212"
    ],
    "lat": 30.9045,
    "lng": 77.0967
  },
  {
    "name": "Solapur",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Solapur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Navi Peth"
    ],
    "pincodes": [
      "413001"
    ],
    "lat": 17.6599,
    "lng": 75.9064
  },
  {
    "name": "Sonipat",
    "state": "Haryana",
    "code": "HR",
    "district": "Sonipat",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sector 14"
    ],
    "pincodes": [
      "131001"
    ],
    "lat": 28.9931,
    "lng": 77.0151
  },
  {
    "name": "Sri Ganganagar",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Sri Ganganagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Jawahar Nagar"
    ],
    "pincodes": [
      "335001"
    ],
    "lat": 29.9038,
    "lng": 73.8772
  },
  {
    "name": "Sri Vijaya Puram (Port Blair)",
    "state": "Andaman and Nicobar Islands",
    "code": "AN",
    "district": "South Andaman",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Aberdeen Bazar",
      "Junglighat"
    ],
    "pincodes": [
      "744101"
    ],
    "lat": 11.6234,
    "lng": 92.7265
  },
  {
    "name": "Srikakulam",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Srikakulam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "GT Road"
    ],
    "pincodes": [
      "532001"
    ],
    "lat": 18.2949,
    "lng": 83.8938
  },
  {
    "name": "Srinagar",
    "state": "Jammu and Kashmir",
    "code": "JK",
    "district": "Srinagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Lal Chowk",
      "Rajbagh"
    ],
    "pincodes": [
      "190001"
    ],
    "lat": 34.0837,
    "lng": 74.7973
  },
  {
    "name": "Surat",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Surat",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Adajan",
      "Vesu"
    ],
    "pincodes": [
      "395001",
      "395007"
    ],
    "lat": 21.1702,
    "lng": 72.8311
  },
  {
    "name": "Tawang",
    "state": "Arunachal Pradesh",
    "code": "AR",
    "district": "Tawang",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Old Market"
    ],
    "pincodes": [
      "790104"
    ],
    "lat": 27.586,
    "lng": 91.8594
  },
  {
    "name": "Tezpur",
    "state": "Assam",
    "code": "AS",
    "district": "Sonitpur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Mission Chariali"
    ],
    "pincodes": [
      "784001"
    ],
    "lat": 26.6528,
    "lng": 92.7926
  },
  {
    "name": "Tezu",
    "state": "Arunachal Pradesh",
    "code": "AR",
    "district": "Lohit",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Tezu Bazar"
    ],
    "pincodes": [
      "792001"
    ],
    "lat": 27.9167,
    "lng": 96.1667
  },
  {
    "name": "Thane",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Thane",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ghodbunder Road",
      "Naupada"
    ],
    "pincodes": [
      "400601"
    ],
    "lat": 19.2183,
    "lng": 72.9781
  },
  {
    "name": "Thanjavur",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Thanjavur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Medical College Road"
    ],
    "pincodes": [
      "613001"
    ],
    "lat": 10.787,
    "lng": 79.1378
  },
  {
    "name": "Thiruvananthapuram",
    "state": "Kerala",
    "code": "KL",
    "district": "Thiruvananthapuram",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Pattom",
      "Kowdiar"
    ],
    "pincodes": [
      "695001"
    ],
    "lat": 8.5241,
    "lng": 76.9366
  },
  {
    "name": "Thoothukudi",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Thoothukudi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Bryant Nagar"
    ],
    "pincodes": [
      "628001"
    ],
    "lat": 8.7642,
    "lng": 78.1348
  },
  {
    "name": "Thoubal",
    "state": "Manipur",
    "code": "MN",
    "district": "Thoubal",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Thoubal Bazar"
    ],
    "pincodes": [
      "795138"
    ],
    "lat": 24.6373,
    "lng": 93.9977
  },
  {
    "name": "Thrissur",
    "state": "Kerala",
    "code": "KL",
    "district": "Thrissur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Swaraj Round"
    ],
    "pincodes": [
      "680001"
    ],
    "lat": 10.5276,
    "lng": 76.2144
  },
  {
    "name": "Tinsukia",
    "state": "Assam",
    "code": "AS",
    "district": "Tinsukia",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Thana Chariali"
    ],
    "pincodes": [
      "786125"
    ],
    "lat": 27.4922,
    "lng": 95.3468
  },
  {
    "name": "Tiruchirappalli",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Tiruchirappalli",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Thillai Nagar"
    ],
    "pincodes": [
      "620001"
    ],
    "lat": 10.7905,
    "lng": 78.7047
  },
  {
    "name": "Tirunelveli",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Tirunelveli",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Palayamkottai"
    ],
    "pincodes": [
      "627001"
    ],
    "lat": 8.7139,
    "lng": 77.7567
  },
  {
    "name": "Tirupati",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Tirupati",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Air Bypass Road"
    ],
    "pincodes": [
      "517501"
    ],
    "lat": 13.6288,
    "lng": 79.4192
  },
  {
    "name": "Tumakuru",
    "state": "Karnataka",
    "code": "KA",
    "district": "Tumakuru",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "SS Puram"
    ],
    "pincodes": [
      "572101"
    ],
    "lat": 13.3379,
    "lng": 77.1173
  },
  {
    "name": "Tura",
    "state": "Meghalaya",
    "code": "ML",
    "district": "West Garo Hills",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Hawakhana"
    ],
    "pincodes": [
      "794001"
    ],
    "lat": 25.5142,
    "lng": 90.2036
  },
  {
    "name": "Udaipur",
    "state": "Rajasthan",
    "code": "RJ",
    "district": "Udaipur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Hiran Magri"
    ],
    "pincodes": [
      "313001"
    ],
    "lat": 24.5854,
    "lng": 73.7125
  },
  {
    "name": "Udaipur (Tripura)",
    "state": "Tripura",
    "code": "TR",
    "district": "Gomati",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ramesh Chowmuhani"
    ],
    "pincodes": [
      "799120"
    ],
    "lat": 23.5333,
    "lng": 91.4833
  },
  {
    "name": "Udhampur",
    "state": "Jammu and Kashmir",
    "code": "JK",
    "district": "Udhampur",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Sailan Talab"
    ],
    "pincodes": [
      "182101"
    ],
    "lat": 32.916,
    "lng": 75.1416
  },
  {
    "name": "Udupi",
    "state": "Karnataka",
    "code": "KA",
    "district": "Udupi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Manipal"
    ],
    "pincodes": [
      "576101",
      "576104"
    ],
    "lat": 13.3409,
    "lng": 74.7421
  },
  {
    "name": "Ujjain",
    "state": "Madhya Pradesh",
    "code": "MP",
    "district": "Ujjain",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Freeganj"
    ],
    "pincodes": [
      "456001"
    ],
    "lat": 23.1765,
    "lng": 75.7885
  },
  {
    "name": "Una",
    "state": "Himachal Pradesh",
    "code": "HP",
    "district": "Una",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Nangal Road"
    ],
    "pincodes": [
      "174303"
    ],
    "lat": 31.4685,
    "lng": 76.2708
  },
  {
    "name": "Vadodara",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Vadodara",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Alkapuri",
      "Fatehgunj"
    ],
    "pincodes": [
      "390001",
      "390007"
    ],
    "lat": 22.3072,
    "lng": 73.1812
  },
  {
    "name": "Valsad",
    "state": "Gujarat",
    "code": "GJ",
    "district": "Valsad",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Tithal Road"
    ],
    "pincodes": [
      "396001"
    ],
    "lat": 20.5992,
    "lng": 72.9342
  },
  {
    "name": "Varanasi",
    "state": "Uttar Pradesh",
    "code": "UP",
    "district": "Varanasi",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Lanka",
      "Sigra"
    ],
    "pincodes": [
      "221001"
    ],
    "lat": 25.3176,
    "lng": 82.9739
  },
  {
    "name": "Vasco da Gama",
    "state": "Goa",
    "code": "GA",
    "district": "South Goa",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Chicalim"
    ],
    "pincodes": [
      "403802"
    ],
    "lat": 15.3982,
    "lng": 73.8113
  },
  {
    "name": "Vellore",
    "state": "Tamil Nadu",
    "code": "TN",
    "district": "Vellore",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Katpadi"
    ],
    "pincodes": [
      "632001"
    ],
    "lat": 12.9165,
    "lng": 79.1325
  },
  {
    "name": "Vijayapura",
    "state": "Karnataka",
    "code": "KA",
    "district": "Vijayapura",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "BLDE Road"
    ],
    "pincodes": [
      "586101"
    ],
    "lat": 16.8302,
    "lng": 75.71
  },
  {
    "name": "Vijayawada",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "NTR",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Benz Circle",
      "Governorpet"
    ],
    "pincodes": [
      "520001",
      "520010"
    ],
    "lat": 16.5062,
    "lng": 80.648
  },
  {
    "name": "Visakhapatnam",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Visakhapatnam",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "MVP Colony",
      "Dwaraka Nagar"
    ],
    "pincodes": [
      "530001",
      "530017"
    ],
    "lat": 17.6868,
    "lng": 83.2185
  },
  {
    "name": "Vizianagaram",
    "state": "Andhra Pradesh",
    "code": "AP",
    "district": "Vizianagaram",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Fort Area"
    ],
    "pincodes": [
      "535001"
    ],
    "lat": 18.1067,
    "lng": 83.3956
  },
  {
    "name": "Warangal",
    "state": "Telangana",
    "code": "TG",
    "district": "Warangal",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Hanamkonda",
      "Kazipet"
    ],
    "pincodes": [
      "506001"
    ],
    "lat": 17.9689,
    "lng": 79.5941
  },
  {
    "name": "Wardha",
    "state": "Maharashtra",
    "code": "MH",
    "district": "Wardha",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Ramnagar"
    ],
    "pincodes": [
      "442001"
    ],
    "lat": 20.7453,
    "lng": 78.6022
  },
  {
    "name": "Yamunanagar",
    "state": "Haryana",
    "code": "HR",
    "district": "Yamunanagar",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Model Town"
    ],
    "pincodes": [
      "135001"
    ],
    "lat": 30.129,
    "lng": 77.2674
  },
  {
    "name": "Ziro",
    "state": "Arunachal Pradesh",
    "code": "AR",
    "district": "Lower Subansiri",
    "popular": false,
    "hasDemoData": false,
    "localities": [
      "Hapoli"
    ],
    "pincodes": [
      "791120"
    ],
    "lat": 27.5449,
    "lng": 93.8197
  }
];

const CITY_ALIASES = {
  "bangalore": "bengaluru",
  "bombay": "mumbai",
  "calcutta": "kolkata",
  "madras": "chennai",
  "poona": "pune",
  "trivandrum": "thiruvananthapuram",
  "cochin": "kochi",
  "baroda": "vadodara",
  "benares": "varanasi",
  "banaras": "varanasi",
  "allahabad": "prayagraj",
  "gurgaon": "gurugram",
  "mysore": "mysuru",
  "mangalore": "mangaluru",
  "pondicherry": "puducherry",
  "port blair": "sri vijaya puram",
  "vizag": "visakhapatnam",
  "gauhati": "guwahati",
  "simla": "shimla",
  "calicut": "kozhikode",
  "trichur": "thrissur",
  "cawnpore": "kanpur",
  "orissa": "odisha",
  "uttaranchal": "uttarakhand"
};

function hasUserSelectedCity() {
  try {
    const raw = localStorage.getItem("caresphere_selected_city");
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return !!(parsed && parsed.name && parsed.state && typeof parsed.lat === "number" && typeof parsed.lng === "number");
  } catch (e) {
    return false;
  }
}

function getSavedCityObject() {
  try {
    const raw = localStorage.getItem("caresphere_selected_city");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name && parsed.state && typeof parsed.lat === "number" && typeof parsed.lng === "number") {
        return parsed;
      }
    }
  } catch (e) {
    return INDIAN_CITIES[0];
  }
  for (let i = 0; i < INDIAN_CITIES.length; i++) {
    if (INDIAN_CITIES[i].name === "Pune") {
      return INDIAN_CITIES[i];
    }
  }
  return INDIAN_CITIES[0];
}

function saveCityObject(cityObj) {
  try {
    localStorage.setItem("caresphere_selected_city", JSON.stringify(cityObj));
    localStorage.setItem("caresphere_city", cityObj.name.toLowerCase());
    saveRecentCity(cityObj);
  } catch (e) {
    return;
  }
}

function getRecentCities() {
  try {
    const raw = localStorage.getItem("caresphere_recent_cities");
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

function saveRecentCity(cityObj) {
  if (!cityObj || !cityObj.name) return;
  try {
    const prev = getRecentCities();
    const filtered = [cityObj];
    for (let i = 0; i < prev.length; i++) {
      if (prev[i].name.toLowerCase() !== cityObj.name.toLowerCase() || prev[i].state !== cityObj.state) {
        filtered.push(prev[i]);
      }
      if (filtered.length >= 4) break;
    }
    localStorage.setItem("caresphere_recent_cities", JSON.stringify(filtered));
  } catch (e) {
    return;
  }
}

function searchIndianCities(query, stateFilter) {
  const rawQ = (query || "").trim().toLowerCase();
  const q = CITY_ALIASES[rawQ] || rawQ;
  const st = stateFilter || "all";
  const results = [];

  for (let i = 0; i < INDIAN_CITIES.length; i++) {
    const c = INDIAN_CITIES[i];
    if (st !== "all" && c.state !== st) continue;
    if (!q) {
      results.push(c);
      continue;
    }
    const textMatch = c.name.toLowerCase().indexOf(q) !== -1 ||
      c.state.toLowerCase().indexOf(q) !== -1 ||
      (c.district && c.district.toLowerCase().indexOf(q) !== -1) ||
      (rawQ !== q && (c.name.toLowerCase().indexOf(rawQ) !== -1 || c.state.toLowerCase().indexOf(rawQ) !== -1));
    const locMatch = c.localities.join(" ").toLowerCase().indexOf(q) !== -1;
    const pinMatch = c.pincodes.join(" ").indexOf(q) !== -1;
    if (textMatch || locMatch || pinMatch) {
      results.push(c);
    }
  }
  results.sort(function (a, b) {
    return a.name.localeCompare(b.name);
  });
  return results;
}

function calculateStraightLineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function findNearestIndianCity(lat, lng) {
  let nearest = INDIAN_CITIES[0];
  let minDist = Infinity;
  for (let i = 0; i < INDIAN_CITIES.length; i++) {
    const c = INDIAN_CITIES[i];
    const d = calculateStraightLineKm(lat, lng, c.lat, c.lng);
    if (d < minDist) {
      minDist = d;
      nearest = c;
    }
  }
  return nearest;
}
