from django.core.management.base import BaseCommand
from jobs.models import Job


JOBS = [
    {
        "title":               "Software Engineer",
        "company":             "TechNova Solutions",
        "location":            "Bangalore, India",
        "description":         "Design, develop, and maintain high-quality software applications. Collaborate with cross-functional teams to define, design, and ship new features. Write clean, maintainable code and participate in code reviews.",
        "required_skills":     "Python, Java, REST APIs, Git, SQL, Problem Solving",
        "salary":              "₹8,00,000 – ₹14,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2+ years",
    },
    {
        "title":               "Python Developer",
        "company":             "CloudBridge Technologies",
        "location":            "Hyderabad, India",
        "description":         "Build and maintain Python-based backend services and APIs. Work with data pipelines, automation scripts, and integrate third-party services. Contribute to code reviews and technical documentation.",
        "required_skills":     "Python, FastAPI, Django, PostgreSQL, Docker, REST APIs",
        "salary":              "₹7,00,000 – ₹12,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "1–3 years",
    },
    {
        "title":               "Django Developer",
        "company":             "InnoSoft India",
        "location":            "Pune, India",
        "description":         "Develop and maintain web applications using Django and Django REST Framework. Design RESTful APIs, integrate databases, and ensure application security. Collaborate with frontend teams for seamless integration.",
        "required_skills":     "Django, Django REST Framework, Python, PostgreSQL, Redis, Git",
        "salary":              "₹6,50,000 – ₹11,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "1–3 years",
    },
    {
        "title":               "Java Developer",
        "company":             "InfoSys Digital",
        "location":            "Chennai, India",
        "description":         "Develop enterprise-grade Java applications using Spring Boot. Build microservices, implement business logic, and write unit and integration tests. Participate in agile ceremonies and code reviews.",
        "required_skills":     "Java, Spring Boot, Hibernate, MySQL, Maven, Microservices, JUnit",
        "salary":              "₹7,50,000 – ₹13,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2–4 years",
    },
    {
        "title":               "Frontend Developer",
        "company":             "PixelCraft Studios",
        "location":            "Mumbai, India",
        "description":         "Build responsive and accessible web interfaces using modern frontend technologies. Translate UI/UX designs into functional components, optimise for performance, and ensure cross-browser compatibility.",
        "required_skills":     "HTML, CSS, JavaScript, Tailwind CSS, Git, Responsive Design",
        "salary":              "₹5,00,000 – ₹9,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "1–2 years",
    },
    {
        "title":               "React Developer",
        "company":             "AppVerse Labs",
        "location":            "Noida, India",
        "description":         "Build dynamic, component-based web applications using React.js. Manage application state with Redux or Context API, integrate REST APIs, and write unit tests. Collaborate closely with backend and design teams.",
        "required_skills":     "React.js, Redux, JavaScript, REST APIs, HTML, CSS, Git",
        "salary":              "₹7,00,000 – ₹12,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2+ years",
    },
    {
        "title":               "Full Stack Developer",
        "company":             "Nexus Technologies",
        "location":            "Bangalore, India",
        "description":         "Design and implement full-stack web applications from database to UI. Build REST APIs with Node.js or Django, develop React frontends, and manage deployments. Own features end-to-end in an agile environment.",
        "required_skills":     "React.js, Node.js, Python, PostgreSQL, Docker, REST APIs, Git",
        "salary":              "₹9,00,000 – ₹16,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "3+ years",
    },
    {
        "title":               "Backend Developer",
        "company":             "DataStream Systems",
        "location":            "Gurgaon, India",
        "description":         "Design and develop scalable server-side applications and APIs. Optimise database queries, implement caching strategies, and ensure high availability. Write clean, tested, and documented code.",
        "required_skills":     "Node.js, Express.js, MongoDB, PostgreSQL, Redis, REST APIs, Docker",
        "salary":              "₹8,00,000 – ₹14,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2–4 years",
    },
    {
        "title":               "DevOps Engineer",
        "company":             "CloudOps India",
        "location":            "Remote, India",
        "description":         "Build and maintain CI/CD pipelines, manage cloud infrastructure, and ensure system reliability. Automate deployments, monitor services, and collaborate with development teams to streamline the software delivery process.",
        "required_skills":     "AWS, Docker, Kubernetes, Terraform, Jenkins, Linux, Python, CI/CD",
        "salary":              "₹10,00,000 – ₹18,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "3+ years",
    },
    {
        "title":               "Data Analyst",
        "company":             "InsightMetrics Pvt Ltd",
        "location":            "Hyderabad, India",
        "description":         "Analyse large datasets to uncover trends and business insights. Create dashboards and reports using BI tools, write SQL queries, and collaborate with stakeholders to drive data-informed decisions.",
        "required_skills":     "SQL, Python, Power BI, Tableau, Excel, Pandas, Data Visualisation",
        "salary":              "₹5,50,000 – ₹10,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "1–3 years",
    },
    {
        "title":               "AI/ML Engineer",
        "company":             "DeepMind Analytics",
        "location":            "Bangalore, India",
        "description":         "Research, design, and deploy machine learning models for real-world applications. Work with structured and unstructured data, build ML pipelines, and integrate models into production systems.",
        "required_skills":     "Python, TensorFlow, PyTorch, Scikit-learn, NLP, SQL, Docker, MLflow",
        "salary":              "₹12,00,000 – ₹22,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "3+ years",
    },
    {
        "title":               "QA Engineer",
        "company":             "TestPro Solutions",
        "location":            "Pune, India",
        "description":         "Ensure software quality by designing test plans, writing automated and manual test cases, and identifying defects early. Work closely with developers and product managers in an agile process.",
        "required_skills":     "Selenium, Python, TestNG, JIRA, API Testing, Postman, SQL",
        "salary":              "₹5,00,000 – ₹9,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "1–3 years",
    },
    {
        "title":               "Cloud Engineer",
        "company":             "SkyStack Technologies",
        "location":            "Chennai, India",
        "description":         "Design, deploy, and manage cloud infrastructure on AWS or Azure. Implement infrastructure-as-code, optimise costs, and ensure security and compliance of cloud environments.",
        "required_skills":     "AWS, Azure, Terraform, Linux, Docker, Python, Networking, IAM",
        "salary":              "₹9,00,000 – ₹16,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2–4 years",
    },
    {
        "title":               "Android Developer",
        "company":             "MobileCraft Studios",
        "location":            "Mumbai, India",
        "description":         "Build and publish native Android applications using Kotlin. Implement features, integrate REST APIs, optimise performance, and ensure a smooth user experience across devices.",
        "required_skills":     "Kotlin, Java, Android SDK, Jetpack Compose, Retrofit, Firebase, Git",
        "salary":              "₹7,00,000 – ₹13,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2+ years",
    },
    {
        "title":               "UI/UX Designer",
        "company":             "CreativeEdge Design",
        "location":            "Bangalore, India",
        "description":         "Create user-centred designs for web and mobile products. Conduct user research, build wireframes and prototypes, and collaborate with developers to deliver high-quality interfaces.",
        "required_skills":     "Figma, Adobe XD, User Research, Wireframing, Prototyping, CSS, HTML",
        "salary":              "₹6,00,000 – ₹11,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2+ years",
    },
    {
        "title":               "Node.js Developer",
        "company":             "ServerLogic India",
        "location":            "Noida, India",
        "description":         "Build scalable server-side applications and REST APIs using Node.js and Express. Work with MongoDB or PostgreSQL, implement authentication, and deploy services using Docker.",
        "required_skills":     "Node.js, Express.js, MongoDB, PostgreSQL, JWT, Docker, REST APIs",
        "salary":              "₹7,00,000 – ₹12,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2–3 years",
    },
    {
        "title":               "Data Engineer",
        "company":             "PipelineIQ Technologies",
        "location":            "Hyderabad, India",
        "description":         "Design and build robust data pipelines and ETL workflows. Work with big data tools, maintain data warehouses, and ensure data quality and availability for analytics and reporting.",
        "required_skills":     "Python, Apache Spark, Apache Kafka, SQL, AWS Glue, Airflow, Redshift",
        "salary":              "₹10,00,000 – ₹18,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "3+ years",
    },
    {
        "title":               "Cyber Security Analyst",
        "company":             "SecureNet India",
        "location":            "Delhi, India",
        "description":         "Monitor and protect organisational systems from cyber threats. Conduct vulnerability assessments, implement security policies, respond to incidents, and ensure compliance with security standards.",
        "required_skills":     "Network Security, SIEM, Penetration Testing, Python, Linux, Firewalls, ISO 27001",
        "salary":              "₹8,00,000 – ₹14,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2–4 years",
    },
    {
        "title":               "Business Analyst",
        "company":             "BridgeConsult Partners",
        "location":            "Bangalore, India",
        "description":         "Gather and document business requirements, analyse processes, and bridge the gap between stakeholders and technology teams. Create functional specifications, user stories, and assist in UAT.",
        "required_skills":     "Business Analysis, SQL, Excel, JIRA, Agile, Stakeholder Management, Wireframing",
        "salary":              "₹6,00,000 – ₹11,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "2–4 years",
    },
    {
        "title":               "Software Testing Engineer",
        "company":             "QualityFirst Labs",
        "location":            "Pune, India",
        "description":         "Plan and execute comprehensive testing strategies including functional, regression, performance, and security testing. Build automation frameworks and integrate tests into CI/CD pipelines.",
        "required_skills":     "Selenium, Python, Pytest, Postman, JMeter, JIRA, CI/CD, SQL",
        "salary":              "₹5,50,000 – ₹10,00,000/year",
        "employment_type":     Job.EmploymentType.FULL_TIME,
        "experience_required": "1–3 years",
    },
]


class Command(BaseCommand):
    help = "Seed the database with 20 realistic IT/software job postings."

    def handle(self, *args, **options):
        created_count = 0
        skipped_count = 0

        for job_data in JOBS:
            _, created = Job.objects.get_or_create(
                title=job_data["title"],
                company=job_data["company"],
                defaults={
                    "location":            job_data["location"],
                    "description":         job_data["description"],
                    "required_skills":     job_data["required_skills"],
                    "salary":              job_data["salary"],
                    "employment_type":     job_data["employment_type"],
                    "experience_required": job_data["experience_required"],
                },
            )
            if created:
                created_count += 1
                self.stdout.write(f"  Created: {job_data['title']} @ {job_data['company']}")
            else:
                skipped_count += 1

        self.stdout.write("")
        self.stdout.write(self.style.SUCCESS(f"Created {created_count} jobs."))
        self.stdout.write(self.style.WARNING(f"Skipped {skipped_count} existing jobs."))
        self.stdout.write(self.style.SUCCESS("Done."))
