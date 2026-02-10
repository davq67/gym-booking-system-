CREATE DATABASE GymBookingSystem;
GO
USE GymBookingSystem;
GO
CREATE TABLE Users (
    UserID INT PRIMARY KEY IDENTITY(1,1),
    FullName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) UNIQUE NOT NULL
);
CREATE TABLE Activities (
    ActivityID INT PRIMARY KEY IDENTITY(1,1),
    ActivityName NVARCHAR(50) NOT NULL -- йога, зал, бассейн
);
CREATE TABLE Bookings (
    BookingID INT PRIMARY KEY IDENTITY(1,1),
    UserID INT FOREIGN KEY REFERENCES Users(UserID),
    ActivityID INT FOREIGN KEY REFERENCES Activities(ActivityID),
    StartTime DATETIME NOT NULL,
    EndTime DATETIME NOT NULL,
    CONSTRAINT CK_BookingTime CHECK (EndTime > StartTime)
);
