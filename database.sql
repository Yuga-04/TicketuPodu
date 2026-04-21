-- =========================================
-- Movie Ticket Booking System Database
-- FINAL CLEAN VERSION ✅
-- =========================================

DROP DATABASE IF EXISTS movie_booking_db;
CREATE DATABASE movie_booking_db;
USE movie_booking_db;

-- =========================================
-- USERS TABLE
-- =========================================
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================
-- SECURITY QUESTIONS
-- =========================================
CREATE TABLE security_questions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  question VARCHAR(255) NOT NULL,
  answer_hash VARCHAR(255) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================
-- MOVIES
-- =========================================
CREATE TABLE movies (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  genre VARCHAR(100),
  duration INT,
  rating VARCHAR(10),
  poster_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================
-- SHOWS
-- =========================================
CREATE TABLE shows (
  id INT PRIMARY KEY AUTO_INCREMENT,
  movie_id INT NOT NULL,
  show_time VARCHAR(5) NOT NULL,
  show_date DATE NOT NULL,
  theater_name VARCHAR(100) NOT NULL,
  total_seats INT NOT NULL DEFAULT 80,
  available_seats INT NOT NULL DEFAULT 80,
  price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
  UNIQUE KEY unique_show (movie_id, show_date, show_time, theater_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================
-- SEATS (FIXED UNIQUE CONSTRAINT ✅)
-- =========================================
CREATE TABLE seats (
  id INT PRIMARY KEY AUTO_INCREMENT,
  show_id INT NOT NULL,
  seat_number INT NOT NULL,
  row_letter VARCHAR(2) NOT NULL,
  is_booked BOOLEAN DEFAULT FALSE,
  booked_by INT,
  booked_at TIMESTAMP NULL,
  locked_until TIMESTAMP NULL,
  locked_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE CASCADE,
  FOREIGN KEY (booked_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (locked_by) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE KEY unique_seat (show_id, row_letter, seat_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================
-- BOOKINGS
-- =========================================
CREATE TABLE bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  show_id INT NOT NULL,
  seat_ids JSON NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  booking_status VARCHAR(50) DEFAULT 'confirmed',
  payment_status VARCHAR(50) DEFAULT 'completed',
  booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =========================================
-- SAMPLE DATA
-- =========================================
INSERT INTO movies (title, genre, duration, rating) VALUES
('The Dark Knight', 'Action', 152, 'PG-13'),
('Inception', 'Sci-Fi', 148, 'PG-13'),
('Interstellar', 'Sci-Fi', 169, 'PG-13');

INSERT INTO shows (movie_id, show_time, show_date, theater_name, total_seats, available_seats, price) VALUES
(1, '10:00', CURDATE(), 'Theater 1', 80, 80, 250),
(1, '14:00', CURDATE(), 'Theater 1', 80, 80, 250),
(2, '18:00', CURDATE(), 'Theater 2', 100, 100, 300);

-- =========================================
-- STORED PROCEDURE (FIXED ✅)
-- =========================================
DELIMITER $$

CREATE PROCEDURE generate_seats()
BEGIN
  DECLARE done INT DEFAULT 0;
  DECLARE s_id INT;
  DECLARE total INT;
  DECLARE row_num INT;
  DECLARE seat_num INT;
  DECLARE max_per_row INT;
  DECLARE row_char CHAR(1);

  DECLARE cur CURSOR FOR SELECT id, total_seats FROM shows;
  DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

  OPEN cur;

  read_loop: LOOP
    FETCH cur INTO s_id, total;
    IF done THEN
      LEAVE read_loop;
    END IF;

    SET row_num = 1;

    WHILE row_num <= 10 DO
      SET seat_num = 1;
      SET row_char = CHAR(64 + row_num);
      SET max_per_row = CEILING(total / 10);

      WHILE seat_num <= max_per_row 
        AND ((row_num - 1) * max_per_row + seat_num) <= total DO
        
        INSERT INTO seats (show_id, seat_number, row_letter)
        VALUES (s_id, seat_num, row_char);

        SET seat_num = seat_num + 1;
      END WHILE;

      SET row_num = row_num + 1;
    END WHILE;

  END LOOP;

  CLOSE cur;
END$$

DELIMITER ;

-- =========================================
-- EXECUTE
-- =========================================
CALL generate_seats();
DROP PROCEDURE generate_seats;