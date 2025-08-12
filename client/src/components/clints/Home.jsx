import React from 'react';
import Navbar from './Navbar'; 
import Skill from './clientCompenents/Skills'; // Adjust the import path as necessary
import Project from './clientCompenents/Project'; // Adjust the import path as necessary
import Education from './clientCompenents/Education'; // Adjust the import path as necessary
import Experience from './clientCompenents/Experience'; // Adjust the import path as necessary

const Home = () => {
  return (
    <>
      <Navbar />
      <div className="pt-16"> {/* Add some top padding to prevent content hiding behind sticky navbar */}
        Home
      </div>
      <Skill />
      <Project />
      <Education />
      <Experience />

    </>
  );
}

export default Home;
