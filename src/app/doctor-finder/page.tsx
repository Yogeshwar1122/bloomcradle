'use client';

import { useState } from 'react';
import { MapPin, Phone, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/page-header';

const mockDoctors = [
  {
    name: 'Dr. Emily Carter',
    specialty: 'Pediatrician',
    clinic: 'Sunshine Pediatrics',
    address: '123 Wellness Way, Suite 100, Happyville, USA',
    phone: '+1 (555) 123-4567',
  },
  {
    name: 'Dr. Benjamin Lee',
    specialty: 'Obstetrician-Gynecologist',
    clinic: 'Generations Health Clinic',
    address: '456 Maternity Lane, Caretown, USA',
    phone: '+1 (555) 987-6543',
  },
  {
    name: 'Dr. Olivia Rodriguez',
    specialty: 'Lactation Consultant',
    clinic: 'Nurture & Nourish',
    address: '789 Milk Street, Support City, USA',
    phone: '+1 (555) 234-5678',
  },
    {
    name: 'Dr. Aarav Sharma',
    specialty: 'Pediatrician',
    clinic: 'Child Health Associates',
    address: '101 Healing Touch Road, Mumbai, India',
    phone: '+91 22 1234 5678',
  },
  {
    name: 'Dr. Chloe Dubois',
    specialty: 'Perinatal Psychiatrist',
    clinic: 'Maternal Minds Clinic',
    address: '23 Serenity Ave, Paris, France',
    phone: '+33 1 23 45 67 89',
  },
];


export default function DoctorFinderPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [locationTerm, setLocationTerm] = useState('');
  const [filteredDoctors, setFilteredDoctors] = useState(mockDoctors);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    let results = mockDoctors;

    if (searchTerm) {
      const lowercasedTerm = searchTerm.toLowerCase();
      results = results.filter(
        (doctor) =>
          doctor.name.toLowerCase().includes(lowercasedTerm) ||
          doctor.specialty.toLowerCase().includes(lowercasedTerm) ||
          doctor.clinic.toLowerCase().includes(lowercasedTerm)
      );
    }

    if (locationTerm) {
        const lowercasedLocation = locationTerm.toLowerCase();
        results = results.filter((doctor) => 
            doctor.address.toLowerCase().includes(lowercasedLocation)
        );
    }

    setFilteredDoctors(results);
  };

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <PageHeader
        title="Find a Specialist"
        description="Search for pediatricians, OB-GYNs, and other specialists near you."
      />
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
              <Input
                placeholder="Search by name, specialty..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow"
              />
              <Input
                placeholder="City, State, or Country"
                value={locationTerm}
                onChange={(e) => setLocationTerm(e.target.value)}
                className="flex-grow"
              />
              <Button type="submit" className="gap-2">
                <Search className="h-4 w-4" />
                Search
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDoctors.map((doctor, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle>{doctor.name}</CardTitle>
                <CardDescription>{doctor.specialty}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="font-semibold">{doctor.clinic}</p>
                <div className="flex items-start gap-3 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{doctor.address}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  <span>{doctor.phone}</span>
                </div>
              </CardContent>
            </Card>
          ))}
          {filteredDoctors.length === 0 && (
             <div className="col-span-full text-center text-muted-foreground py-12">
                <p>No doctors found matching your search.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
