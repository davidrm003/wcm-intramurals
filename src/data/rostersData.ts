import type { ClassYear, RosterMember, RosterRole } from '../types/league';

const RED_FIRST_YEARS = new Set([
  'Sorochi Anyaibe',
  'Khang Bui',
  'Diya Cherian',
  'Rohil Dhaliwal',
  'Harrish Ganesh',
  'Jean-Jacques Hunter',
  'Amanda Kahlenberg',
  'Brooke Keough',
  'Ilyas Kose',
  'Hannah Li',
  'David Mastro',
  'Jessica Plancarte Lopez',
  'Sarah Rojas',
  'Caitlin Schwarz',
  'Julianna Smith',
  'Caitlynn Tran',
  'Anuksha Wickramasinghe',
]);

const RED_HOUSE_LEADERS = new Set([
  'Sonal Swain',
  'Ian Dinmore',
  'Jasmine Yu',
  'Alexandra Drian',
]);

const RED_HOUSE_ADMINS = new Set(['Annie McVeigh']);

const PURPLE_FIRST_YEARS = new Set([
  'Kiran Abraham-Aggarwal',
  'Priyanka Babu',
  'Eesha Chakraborty',
  'Chin Chin Choi',
  'Wanying Dong',
  'Faris Gomaa',
  'Tara Ivic-Pavlicic',
  'Srijan Kalva',
  'Jessica Kim',
  'Grant Lai',
  'Kai-Lin Liu',
  'Ethan McCarthy',
  'Connor Purcell',
  'Maureen Schwarz',
  'Raveena Vij',
  'Lucy Xu',
]);

const PURPLE_HOUSE_LEADERS = new Set([
  'Sarah Mansour',
  'Pooja Lalwani',
  'Ruth Jones',
]);

const PURPLE_HOUSE_ADMINS = new Set(['Daniel Markowitz']);

const PURPLE_RAW_NAMES: [string, string][] = [
  ['Kiran', 'Abraham-Aggarwal'],
  ['Chukwuebuka', 'Achebe'],
  ['Anisah', 'Alladeen'],
  ['Paia', 'Amelio'],
  ['Priyanka', 'Babu'],
  ['Alexandra', 'Baker'],
  ['Daniel', 'Barbakoff'],
  ['Heather', 'Berman'],
  ['Breiana', 'Campbell'],
  ['Eesha', 'Chakraborty'],
  ['Celine', 'Chen'],
  ['Jacqueline', 'Cho'],
  ['Chin Chin', 'Choi'],
  ['Dan', 'Colombo'],
  ['Bryce', 'Demopoulos'],
  ['Wanying', 'Dong'],
  ['Emily', 'Drysdale'],
  ['Cecelia', 'Eggleston'],
  ['Noelle', 'Eghbali'],
  ['Eirene', 'Fithian'],
  ['Robert', 'Freitag'],
  ['Pranya', 'Gaddipati'],
  ['Andrea', 'Garrido'],
  ['Faris', 'Gomaa'],
  ['Tonatiuh', 'Gonzalez'],
  ['Amrit', 'Hingorani'],
  ['Michelle', 'Ho'],
  ['Yuhsin', 'Huang'],
  ['Michael', 'Iskols'],
  ['Tara', 'Ivic-Pavlicic'],
  ['Ruth', 'Jones'],
  ['Tara', 'Joseph'],
  ['Srijan', 'Kalva'],
  ['Isabella', 'Karabinas'],
  ['Bryce', 'Katch'],
  ['Shazain', 'Khan'],
  ['Hyejin', 'Kim'],
  ['Won Jun', 'Kim'],
  ['Jessica', 'Kim'],
  ['Grant', 'Lai'],
  ['Pooja', 'Lalwani'],
  ['Stanley', 'Lam'],
  ['Courtney', 'Lee'],
  ['Kirby', 'Leo'],
  ['Wei', 'Li'],
  ['Kai-Lin', 'Liu'],
  ['Kelly', 'Long'],
  ['Isabel', 'Lopez'],
  ['Allen', 'Lu'],
  ['Victor', 'Manon'],
  ['Sarah', 'Mansour'],
  ['Daniel', 'Markowitz'],
  ['Ethan', 'McCarthy'],
  ['Rachel', 'Mikofsky'],
  ['Raul', 'Montes'],
  ['Ernesto', 'Morfin Montes de Oca'],
  ['Menaka', 'Narayanan'],
  ['Errol', 'Nisbeth'],
  ['Arsen', 'Omurzakov'],
  ['Cristian', 'Ovies'],
  ['Christopher', 'Padilla'],
  ['Steven', 'Persaud'],
  ['Benjamin', 'Persons'],
  ['Stephanie', 'Pierre'],
  ['Paulina', 'Przygonska'],
  ['Connor', 'Purcell'],
  ['Mariko', 'Ronan'],
  ['Sydney', 'Roth'],
  ['Nathaniel', 'Roy'],
  ['Maureen', 'Schwarz'],
  ['Daniel', 'Shaver'],
  ['Jeffrey', 'Shi'],
  ['Mark', 'Shilling'],
  ['Ezra', 'Shimabenga'],
  ['Diego', 'Sialer'],
  ['Sarah', 'Soellner-Szwed'],
  ['Miles', 'Spencer'],
  ['Sarah', 'Stucky'],
  ['Hannah', 'Swimm'],
  ['Maisha', 'Uddin'],
  ['Fernando', 'Vicente'],
  ['Raveena', 'Vij'],
  ['Jillian', 'Wachira'],
  ['Adam', 'Wang'],
  ['Grace', 'Xiang'],
  ['Abigail', 'Xie'],
  ['Lucy', 'Xu'],
  ['Tim', 'Xu'],
  ['Madeline', 'Young'],
  ['Zachary', 'Zaroogian'],
  ['Rebecca', 'Zhang'],
  ['Constance', 'Zhou'],
  ['Ashley', 'Zhu'],
];

const RED_RAW_NAMES: [string, string][] = [
  ['Mehrose', 'Ahmad'],
  ['Sorochi', 'Anyaibe'],
  ['Anish', 'Attarde'],
  ['NatalieDeana', 'Badillo'],
  ['Katherine', 'Bell'],
  ['Juan', 'Briano'],
  ['Julia', 'Brittain'],
  ['Khang', 'Bui'],
  ['Christopher', 'Chan'],
  ['Jeremy', 'Chang'],
  ['Harrison', 'Chen'],
  ['Diya', 'Cherian'],
  ['Kellsey', 'Church'],
  ['Malcolm', 'Conner'],
  ['Rina', 'Davidson'],
  ['Keanu', 'Davis'],
  ['Nicolas', 'Deruiter'],
  ['Rohil', 'Dhaliwal'],
  ['Ian', 'Dinmore'],
  ['Ahmet', 'Doymaz'],
  ['Alexandra', 'Drian'],
  ['Rushane', 'Dunn'],
  ['Grace', 'Forsyth'],
  ['Harrish', 'Ganesh'],
  ['Jacqueline', 'Han'],
  ['Emma', 'Hartman'],
  ['Stephanie', 'Hsu'],
  ['Jean-Jacques', 'Hunter'],
  ['Spencer', 'Huynh'],
  ['Youseff', 'Jakher'],
  ['Arash', 'Jalali-Sohi'],
  ['Swarna', 'Jeewajee'],
  ['Helen', 'Jin-Lee'],
  ['Catherine', 'Jones'],
  ['Amanda', 'Kahlenberg'],
  ['Claire', 'Kenney'],
  ['Brooke', 'Keough'],
  ['Makayla', 'Kochheiser'],
  ['Ilyas', 'Kose'],
  ['Andrew', 'Kuzemczak'],
  ['Ryan', 'Kwon'],
  ['Lawrence', 'Kwong'],
  ['Young Sun', 'Lee'],
  ['Hannah', 'Li'],
  ['Ashley', 'Lo'],
  ['Joseph', 'Lohmann'],
  ['Rachel', 'Lorenc'],
  ['Cheryl', 'Mai'],
  ['Shayna', 'Mallett'],
  ['Dylan', 'Manuele'],
  ['David', 'Mastro'],
  ['Justin', 'McCaskill'],
  ['Annie', 'McVeigh'],
  ['Abucar', 'Mohamed'],
  ['Noor', 'Nassar'],
  ['Santiago', 'Noriega Madrazo'],
  ['Kwabena', 'Ofori-Atta'],
  ['Rita', 'Ohan'],
  ['Destiny', 'Okoro'],
  ['Michael', 'Ong'],
  ['Gwynne', 'Ozkan'],
  ['Sara', 'Perelmuter'],
  ['Luis', 'Perez Valencia'],
  ['Jessica', 'Plancarte Lopez'],
  ['Neetika', 'Rastogi'],
  ['Myles', 'Reed'],
  ['Sarah', 'Rojas'],
  ['Brendan', 'Roth'],
  ['Rohan', 'Roy'],
  ['Christian', 'Saffran'],
  ['Caitlin', 'Schwarz'],
  ['Hamna', 'Shafiq'],
  ['Uthman', 'Shukairy'],
  ['Julianna', 'Smith'],
  ['Ian', 'Stevens'],
  ['Sonal', 'Swain'],
  ['Caitlynn', 'Tran'],
  ['Katherine', 'Tsang'],
  ['Eren', 'Ucar'],
  ['Aileen', 'Ugurbil'],
  ['Robert', 'Uzzo'],
  ['Victoria', 'von Saucken'],
  ['Kellen', 'Vu'],
  ['Taylor', 'Wallace'],
  ['Anuksha', 'Wickramasinghe'],
  ['Lily', 'Woolf'],
  ['Haoqing', 'Wu'],
  ['Angela', 'Youn'],
  ['Jasmine', 'Yu'],
  ['Steven', 'Zeldin'],
  ['Kenia', 'Zepeda Carrillo'],
  ['Eric', 'Zhao'],
];

const UPPER_YEAR_POOL: ClassYear[] = [
  '2nd Year',
  '2nd Year',
  '2nd Year',
  '3rd Year',
  '3rd Year',
  '3rd Year',
  '4th Year',
  '4th Year',
  'Post-4th',
];

const ALL_YEAR_POOL: ClassYear[] = [
  '1st Year',
  '1st Year',
  '1st Year',
  '2nd Year',
  '2nd Year',
  '2nd Year',
  '3rd Year',
  '3rd Year',
  '3rd Year',
  '4th Year',
  '4th Year',
  'Post-4th',
];

function deterministicHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildRedHouseRoster(): RosterMember[] {
  return RED_RAW_NAMES.map(([firstName, lastName], index) => {
    const fullName = `${firstName} ${lastName}`;
    const isFirstYear = RED_FIRST_YEARS.has(fullName);
    const role: RosterRole = RED_HOUSE_LEADERS.has(fullName)
      ? 'House Leader'
      : RED_HOUSE_ADMINS.has(fullName)
        ? 'House Admin'
        : 'Member';

    const year: ClassYear = isFirstYear
      ? '1st Year'
      : UPPER_YEAR_POOL[deterministicHash(`red-${fullName}`) % UPPER_YEAR_POOL.length];

    return {
      id: `red-m-${index + 1}`,
      firstName,
      lastName,
      year,
      role,
    };
  });
}

function buildPurpleHouseRoster(): RosterMember[] {
  return PURPLE_RAW_NAMES.map(([firstName, lastName], index) => {
    const fullName = `${firstName} ${lastName}`;
    const isFirstYear = PURPLE_FIRST_YEARS.has(fullName);
    const role: RosterRole = PURPLE_HOUSE_LEADERS.has(fullName)
      ? 'House Leader'
      : PURPLE_HOUSE_ADMINS.has(fullName)
        ? 'House Admin'
        : 'Member';

    const year: ClassYear = isFirstYear
      ? '1st Year'
      : UPPER_YEAR_POOL[deterministicHash(`purple-${fullName}`) % UPPER_YEAR_POOL.length];

    return {
      id: `purple-m-${index + 1}`,
      firstName,
      lastName,
      year,
      role,
    };
  });
}

const SAMPLE_FIRST_NAMES = [
  'Aarav', 'Abigail', 'Aidan', 'Aisha', 'Alana', 'Alec', 'Elena', 'Amara',
  'Ananya', 'Andre', 'Audrey', 'Benjamin', 'Bianca', 'Caleb', 'Camila', 'Carter',
  'Chloe', 'Clara', 'Colin', 'Darius', 'Devon', 'Eleanor', 'Eli', 'Elise',
  'Emilio', 'Ethan', 'Evelyn', 'Farah', 'Felix', 'Fiona', 'Gabriel', 'Gemma',
  'Hana', 'Henry', 'Imani', 'Isaac', 'Isabel', 'Jada', 'Jared', 'Jillian',
  'Jonah', 'Josiah', 'Julian', 'Kaitlyn', 'Karan', 'Kayla', 'Kendall', 'Kieran',
  'Laila', 'Landon', 'Lauren', 'Leo', 'Liam', 'Lila', 'Logan', 'Lucas',
  'Lydia', 'Madeline', 'Malik', 'Marco', 'Maren', 'Mateo', 'Maya', 'Megan',
  'Micah', 'Mina', 'Nadia', 'Nathan', 'Nikhil', 'Nora', 'Olivia', 'Omar',
  'Owen', 'Paige', 'Priya', 'Quinn', 'Rafael', 'Rhea', 'Roman', 'Rowan',
  'Ruby', 'Samira', 'Samuel', 'Sana', 'Savannah', 'Sebastian', 'Sienna', 'Simon',
  'Simone', 'Sophia', 'Soren', 'Talia', 'Tarek', 'Tessa', 'Theo', 'Uma',
  'Valeria', 'Victor', 'Vivian', 'Wesley', 'Yara', 'Zain', 'Zoe', 'Zuri',
];

const SAMPLE_LAST_NAMES = [
  'Abebe', 'Acosta', 'Adams', 'Agarwal', 'Alvarez', 'Andersen', 'Bae', 'Baker',
  'Banerjee', 'Baptiste', 'Barnes', 'Bauer', 'Becker', 'Bennett', 'Bhatia', 'Bishop',
  'Blanco', 'Bowman', 'Boyd', 'Brennan', 'Brooks', 'Cabrera', 'Caldwell', 'Campos',
  'Carlson', 'Castillo', 'Chandra', 'Chauhan', 'Chavez', 'Cho', 'Choi', 'Chowdhury',
  'Clark', 'Cohen', 'Coleman', 'Collins', 'Contreras', 'Cooper', 'Cortez', 'Cruz',
  'Cunningham', 'Das', 'Decker', 'Delgado', 'Desai', 'Diaz', 'Dixon', 'Dominguez',
  'Donovan', 'Douglas', 'Doyle', 'Ebrahim', 'Edwards', 'Ellis', 'Espinoza', 'Estrada',
  'Evans', 'Farooq', 'Fernandez', 'Figueroa', 'Fischer', 'Flores', 'Foley', 'Foster',
  'Franco', 'Freeman', 'Fuentes', 'Gallagher', 'Garcia', 'Garza', 'Gomez', 'Gonzalez',
  'Gordon', 'Graham', 'Grant', 'Gray', 'Green', 'Griffin', 'Guerrero', 'Gupta',
  'Gutierrez', 'Haddad', 'Hall', 'Hamilton', 'Hansen', 'Harper', 'Harris', 'Hassan',
  'Hayes', 'Henderson', 'Hernandez', 'Herrera', 'Hicks', 'Hoffman', 'Holland', 'Holmes',
  'Howard', 'Huang', 'Hughes', 'Ibrahim', 'Iqbal', 'Jackson', 'Jacobs', 'Jain',
  'James', 'Jenkins', 'Jensen', 'Jimenez', 'Johnson', 'Jordan', 'Joshi', 'Kahn',
  'Kapoor', 'Katz', 'Kaur', 'Keller', 'Kelley', 'Kennedy', 'Khan', 'Kim',
  'King', 'Klein', 'Knight', 'Kramer', 'Krishnan', 'Kumar', 'Lam', 'Lane',
  'Larson', 'Lawrence', 'Lawson', 'Le', 'Leung', 'Levine', 'Lewis', 'Lim',
  'Lin', 'Liu', 'Long', 'Lopez', 'Lowe', 'Lucas', 'Luna', 'Lynch',
  'Maldonado', 'Malik', 'Mann', 'Marshall', 'Martin', 'Martinez', 'Mason', 'Mathews',
  'McCarthy', 'McDonald', 'Medina', 'Mehta', 'Mendez', 'Mendoza', 'Meyer', 'Miller',
  'Mills', 'Miranda', 'Mitchell', 'Molina', 'Monroe', 'Montoya', 'Moore', 'Morales',
  'Moreno', 'Morgan', 'Morris', 'Morrison', 'Moss', 'Mueller', 'Mukherjee', 'Munoz',
  'Murphy', 'Murray', 'Myers', 'Nair', 'Nakamura', 'Navarro', 'Nelson', 'Newell',
  'Nguyen', 'Nichols', 'Nolan', 'Novak', 'Nunez', 'OConnor', 'Okafor', 'Oliver',
  'Olson', 'Ortega', 'Ortiz', 'Owens', 'Padilla', 'Page', 'Palmer', 'Pandey',
  'Park', 'Parker', 'Patel', 'Patterson', 'Paul', 'Payne', 'Pearson', 'Pena',
  'Perez', 'Perkins', 'Perry', 'Peters', 'Peterson', 'Pham', 'Phillips', 'Pierce',
  'Pineda', 'Porter', 'Powell', 'Prasad', 'Price', 'Pruitt', 'Quinn', 'Rahman',
  'Ramirez', 'Ramos', 'Rao', 'Rasmussen', 'Ray', 'Reddy', 'Reese', 'Reeves',
  'Reid', 'Reyes', 'Reynolds', 'Rhodes', 'Rice', 'Richards', 'Richardson', 'Riley',
  'Rios', 'Rivas', 'Rivera', 'Robbins', 'Roberts', 'Robertson', 'Robinson', 'Robles',
  'Rocha', 'Rodgers', 'Rodriguez', 'Rogers', 'Romero', 'Rosales', 'Rose', 'Rosen',
  'Ross', 'Rossi', 'Rubio', 'Ruiz', 'Russell', 'Russo', 'Ryan', 'Saad',
  'Salazar', 'Salinas', 'Sampson', 'Sanchez', 'Sanders', 'Sandoval', 'Santiago', 'Santos',
  'Sarkar', 'Sato', 'Saunders', 'Schmidt', 'Schneider', 'Schultz', 'Schwartz', 'Scott',
  'Sen', 'Serrano', 'Shah', 'Sharma', 'Sharp', 'Shaw', 'Sheikh', 'Shelton',
  'Shen', 'Shepard', 'Sherman', 'Shin', 'Silva', 'Simmons', 'Simon', 'Simpson',
  'Singh', 'Sinha', 'Sloan', 'Snyder', 'Solis', 'Solomon', 'Song', 'Sosa',
  'Soto', 'Spencer', 'Srinivasan', 'Stanley', 'Steele', 'Stein', 'Stephens', 'Stern',
  'Stewart', 'Stone', 'Strickland', 'Suarez', 'Subramanian', 'Sullivan', 'Sun', 'Sutton',
  'Swanson', 'Sweeney', 'Syed', 'Takahashi', 'Tam', 'Tan', 'Tanaka', 'Tang',
  'Tate', 'Taylor', 'Terry', 'Thomas', 'Thompson', 'Thornton', 'Todd', 'Torres',
  'Townsend', 'Trujillo', 'Tsai', 'Tucker', 'Turner', 'Underwood', 'Valdez', 'Valencia',
  'Valenzuela', 'Vargas', 'Varma', 'Vasquez', 'Vaughan', 'Vega', 'Velasquez', 'Velez',
  'Verma', 'Villanueva', 'Villarreal', 'Wagner', 'Walker', 'Walsh', 'Walters', 'Walton',
  'Wang', 'Ward', 'Warner', 'Warren', 'Washington', 'Waters', 'Watkins', 'Watson',
  'Watts', 'Weaver', 'Webb', 'Weber', 'Webster', 'Weiss', 'Welch', 'Wells',
  'West', 'Wheeler', 'Whitaker', 'White', 'Wilkins', 'Wilkinson', 'Williams', 'Williamson',
  'Willis', 'Wilson', 'Winters', 'Wise', 'Wolf', 'Wolfe', 'Wong', 'Wood',
  'Woods', 'Woodward', 'Wright', 'Xu', 'Yadav', 'Yamamoto', 'Yang', 'Yates',
  'Ye', 'Yeh', 'Yoo', 'Yoon', 'York', 'Young', 'Zaman', 'Zamora',
  'Zavala', 'Zhang', 'Zhou', 'Zhu', 'Zimmerman', 'Zuniga',
];

function buildSampleHouseRoster(
  houseId: string,
  seedOffset: number,
  count: number
): RosterMember[] {
  const members: RosterMember[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < count; i++) {
    let attempt = 0;
    let firstName = '';
    let lastName = '';
    do {
      const fIdx =
        deterministicHash(`${houseId}-fn-${seedOffset}-${i}-${attempt}`) %
        SAMPLE_FIRST_NAMES.length;
      const lIdx =
        deterministicHash(`${houseId}-ln-${seedOffset}-${i}-${attempt}`) %
        SAMPLE_LAST_NAMES.length;
      firstName = SAMPLE_FIRST_NAMES[fIdx];
      lastName = SAMPLE_LAST_NAMES[lIdx];
      attempt += 1;
    } while (usedNames.has(`${firstName} ${lastName}`) && attempt < 20);

    usedNames.add(`${firstName} ${lastName}`);
    const year =
      ALL_YEAR_POOL[
        deterministicHash(`${houseId}-yr-${seedOffset}-${i}`) % ALL_YEAR_POOL.length
      ];
    const role: RosterRole = i < 3 ? 'House Leader' : 'Member';

    members.push({
      id: `${houseId}-m-${i + 1}`,
      firstName,
      lastName,
      year,
      role,
    });
  }

  return members.sort(
    (a, b) =>
      a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName)
  );
}

export const INITIAL_ROSTERS: Record<string, RosterMember[]> = {
  red: buildRedHouseRoster(),
  orange: buildSampleHouseRoster('orange', 11, 58),
  yellow: buildSampleHouseRoster('yellow', 23, 56),
  green: buildSampleHouseRoster('green', 37, 60),
  blue: buildSampleHouseRoster('blue', 53, 61),
  purple: buildPurpleHouseRoster(),
};
