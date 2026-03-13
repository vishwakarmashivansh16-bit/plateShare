-- PlateShare MySQL schema
-- Recommended: MySQL 8.0+

CREATE TABLE IF NOT EXISTS Users (
  id VARCHAR(40) PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  passwordHash VARCHAR(255) NOT NULL,
  role ENUM('user','restaurant','ngo') NOT NULL,
  name VARCHAR(120) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Restaurants (
  id VARCHAR(40) PRIMARY KEY,
  userId VARCHAR(40) NOT NULL UNIQUE,
  displayName VARCHAR(140) NOT NULL,
  phone VARCHAR(40) NULL,
  address VARCHAR(240) NOT NULL,
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_restaurants_user FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS FoodListings (
  id VARCHAR(40) PRIMARY KEY,
  restaurantId VARCHAR(40) NOT NULL,
  foodName VARCHAR(160) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  expiryTime TIMESTAMP NOT NULL,
  restaurantAddress VARCHAR(240) NOT NULL,
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  status ENUM('available','reserved','expired','donated') NOT NULL DEFAULT 'available',
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_foodlistings_geo (lat, lng),
  INDEX idx_foodlistings_expiry (expiryTime),
  CONSTRAINT fk_foodlistings_restaurant FOREIGN KEY (restaurantId) REFERENCES Restaurants(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Reservations (
  id VARCHAR(40) PRIMARY KEY,
  listingId VARCHAR(40) NOT NULL,
  userId VARCHAR(40) NOT NULL,
  quantityReserved INT NOT NULL,
  status ENUM('reserved','ready','completed','cancelled') NOT NULL DEFAULT 'reserved',
  qrToken VARCHAR(80) NOT NULL UNIQUE,
  reservedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  readyAt TIMESTAMP NULL,
  completedAt TIMESTAMP NULL,
  cancelledAt TIMESTAMP NULL,
  CONSTRAINT fk_reservations_listing FOREIGN KEY (listingId) REFERENCES FoodListings(id) ON DELETE CASCADE,
  CONSTRAINT fk_reservations_user FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
  INDEX idx_res_user (userId),
  INDEX idx_res_listing (listingId),
  INDEX idx_res_qr (qrToken)
);

CREATE TABLE IF NOT EXISTS Ratings (
  id VARCHAR(40) PRIMARY KEY,
  reservationId VARCHAR(40) NOT NULL UNIQUE,
  userId VARCHAR(40) NOT NULL,
  restaurantId VARCHAR(40) NOT NULL,
  score TINYINT NOT NULL,
  comment VARCHAR(600) NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ratings_reservation FOREIGN KEY (reservationId) REFERENCES Reservations(id) ON DELETE CASCADE,
  CONSTRAINT fk_ratings_user FOREIGN KEY (userId) REFERENCES Users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ratings_restaurant FOREIGN KEY (restaurantId) REFERENCES Restaurants(id) ON DELETE CASCADE,
  INDEX idx_rating_restaurant (restaurantId)
);

CREATE TABLE IF NOT EXISTS Donations (
  id VARCHAR(40) PRIMARY KEY,
  listingId VARCHAR(40) NOT NULL UNIQUE,
  restaurantId VARCHAR(40) NOT NULL,
  status ENUM('available','accepted','completed','expired') NOT NULL DEFAULT 'available',
  acceptedNgoUserId VARCHAR(40) NULL,
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  acceptedAt TIMESTAMP NULL,
  completedAt TIMESTAMP NULL,
  CONSTRAINT fk_donations_listing FOREIGN KEY (listingId) REFERENCES FoodListings(id) ON DELETE CASCADE,
  CONSTRAINT fk_donations_restaurant FOREIGN KEY (restaurantId) REFERENCES Restaurants(id) ON DELETE CASCADE,
  CONSTRAINT fk_donations_ngo FOREIGN KEY (acceptedNgoUserId) REFERENCES Users(id) ON DELETE SET NULL,
  INDEX idx_donations_status (status),
  INDEX idx_donations_ngo (acceptedNgoUserId)
);

-- Impact tracking: computed from Reservations with status='completed'
-- Meals saved = COUNT(completed reservations)
-- Food waste reduced = SUM(quantityReserved) (units). You can convert units->kg in app logic if you store per-item weight.

