import React from 'react';
import { Container } from '../components/layout';
import { Button, Card } from '../components/ui';
import { useNavigate } from 'react-router-dom';

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-20">
        <Container>
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold mb-6">Find Your Perfect Car Wash</h1>
            <p className="text-xl mb-8 text-primary-100">
              Discover, book, and manage car wash services from the best providers near you.
            </p>
            <Button
              variant="ghost"
              size="lg"
              className="bg-white text-primary-600 hover:bg-gray-100"
              onClick={() => navigate('/stations')}
            >
              Explore Stations
            </Button>
          </div>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <Container>
          <h2 className="text-3xl font-bold mb-12 text-center">Why Washify?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center hover">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-3">Easy Discovery</h3>
              <p className="text-gray-600">
                Find nearby car wash stations with real-time availability and customer ratings.
              </p>
            </Card>
            <Card className="text-center hover">
              <div className="text-4xl mb-4">📅</div>
              <h3 className="text-xl font-semibold mb-3">Quick Booking</h3>
              <p className="text-gray-600">
                Reserve your spot instantly with our intuitive booking system.
              </p>
            </Card>
            <Card className="text-center hover">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold mb-3">Manage Services</h3>
              <p className="text-gray-600">
                For owners: Easily manage bookings, services, and customer reviews.
              </p>
            </Card>
          </div>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-50 py-16">
        <Container className="text-center">
          <h2 className="text-3xl font-bold mb-6">Ready to Get Started?</h2>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button variant="primary" size="lg" onClick={() => navigate('/stations')}>
              Browse Stations
            </Button>
            <Button variant="ghost" size="lg" onClick={() => navigate('/register')}>
              Create Account
            </Button>
          </div>
        </Container>
      </section>
    </div>
  );
};

export default HomePage;
