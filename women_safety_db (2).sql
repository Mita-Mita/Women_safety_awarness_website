-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 14, 2026 at 01:49 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `women_safety_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `emergencies`
--

CREATE TABLE `emergencies` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `latitude` decimal(10,7) NOT NULL,
  `longitude` decimal(10,7) NOT NULL,
  `accuracy` decimal(10,2) DEFAULT NULL,
  `status` enum('active','resolved') NOT NULL DEFAULT 'active',
  `resolved_at` datetime(3) DEFAULT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `emergencies`
--

INSERT INTO `emergencies` (`id`, `user_id`, `latitude`, `longitude`, `accuracy`, `status`, `resolved_at`, `created_at`, `updated_at`) VALUES
(1, 2, 23.7994000, 90.3546000, 4508.00, 'active', NULL, '2026-12-05 17:21:31.437', '2026-12-05 17:21:31.437');

-- --------------------------------------------------------

--
-- Table structure for table `emergency_notifications`
--

CREATE TABLE `emergency_notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `emergency_id` bigint(20) UNSIGNED NOT NULL,
  `contact_id` bigint(20) UNSIGNED DEFAULT NULL,
  `contact_name` varchar(120) NOT NULL DEFAULT '',
  `channel` enum('sms','whatsapp','email') NOT NULL,
  `status` enum('sent','failed','skipped') NOT NULL,
  `error` text DEFAULT NULL,
  `provider_response` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`provider_response`)),
  `sent_at` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `emergency_notifications`
--

INSERT INTO `emergency_notifications` (`id`, `emergency_id`, `contact_id`, `contact_name`, `channel`, `status`, `error`, `provider_response`, `sent_at`) VALUES
(1, 1, 1, 'Marzia', 'sms', 'skipped', 'SMS provider not configured', NULL, '2026-12-05 11:21:31.608'),
(2, 1, 1, 'Marzia', 'whatsapp', 'skipped', 'WhatsApp provider not configured', NULL, '2026-12-05 11:21:31.608'),
(3, 1, 1, 'Marzia', 'email', 'skipped', 'Email (SMTP) not configured', NULL, '2026-12-05 11:21:31.608'),
(4, 1, 2, 'Mahabuba', 'sms', 'skipped', 'SMS provider not configured', NULL, '2026-12-05 11:21:31.608'),
(5, 1, 2, 'Mahabuba', 'whatsapp', 'skipped', 'WhatsApp provider not configured', NULL, '2026-12-05 11:21:31.608'),
(6, 1, 2, 'Mahabuba', 'email', 'skipped', 'Email (SMTP) not configured', NULL, '2026-12-05 11:21:31.608');

-- --------------------------------------------------------

--
-- Table structure for table `trusted_contacts`
--

CREATE TABLE `trusted_contacts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `relationship` varchar(80) NOT NULL DEFAULT 'Other',
  `email` varchar(190) NOT NULL DEFAULT '',
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `trusted_contacts`
--

INSERT INTO `trusted_contacts` (`id`, `user_id`, `name`, `phone`, `relationship`, `email`, `created_at`, `updated_at`) VALUES
(1, 2, 'Marzia', '01609560772', 'Friend', 'marjiamitabubt@gmail.com', '2026-12-05 17:13:12.681', '2026-12-05 17:13:12.681'),
(2, 2, 'Mahabuba', '01722315404', 'Family', 'mahabubakhaton230@gmail.com', '2026-12-05 17:21:14.473', '2026-12-05 17:21:14.473');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updated_at` datetime(3) NOT NULL DEFAULT current_timestamp(3) ON UPDATE current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password`, `created_at`, `updated_at`) VALUES
(1, 'Mahabuba', 'mahabubakhaton230@gmail.com', '01722315404', 'mahabuba', '2026-12-05 16:53:26.973', '2026-12-05 17:11:50.335'),
(2, 'Dewan', 'dewanict.web@gmail.com', '01976444302', '$2b$12$mcuMueyy7JJcMPZ9cenx8uMqEEDrefYd26.jJVdH5Yg9giTCPsR0S', '2026-12-05 17:12:31.315', '2026-12-05 17:12:31.315');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `emergencies`
--
ALTER TABLE `emergencies`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_emergencies_user_created` (`user_id`,`created_at`);

--
-- Indexes for table `emergency_notifications`
--
ALTER TABLE `emergency_notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notifications_emergency` (`emergency_id`),
  ADD KEY `fk_notifications_contact` (`contact_id`);

--
-- Indexes for table `trusted_contacts`
--
ALTER TABLE `trusted_contacts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_contacts_user_created` (`user_id`,`created_at`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `emergencies`
--
ALTER TABLE `emergencies`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `emergency_notifications`
--
ALTER TABLE `emergency_notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `trusted_contacts`
--
ALTER TABLE `trusted_contacts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `emergencies`
--
ALTER TABLE `emergencies`
  ADD CONSTRAINT `fk_emergencies_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `emergency_notifications`
--
ALTER TABLE `emergency_notifications`
  ADD CONSTRAINT `fk_notifications_contact` FOREIGN KEY (`contact_id`) REFERENCES `trusted_contacts` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_notifications_emergency` FOREIGN KEY (`emergency_id`) REFERENCES `emergencies` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `trusted_contacts`
--
ALTER TABLE `trusted_contacts`
  ADD CONSTRAINT `fk_contacts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
