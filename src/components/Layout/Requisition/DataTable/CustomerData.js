export const CustomerData = {
    getData() {
        return [
            {
                id: 1000,
                RequisitionTitle: 'QA Engineer',
                RequisitionType: 'New',
                ProjectName: 'SmartDost',
                PrimarySkills: 'Agile, SDLS',
                RequisitionDate: '10-Nov-2024',
                Status: 'Pending',
                Action: 70663
            },
            {
                id: 1001,
                RequisitionTitle: 'ReactJS , Angular',
                RequisitionType: 'New',
                ProjectName: 'HRMS',
                PrimarySkills: 'CSS3, HTML5',
                RequisitionDate: '10-Nov-2024',
                Status: 'Closed',
                Action: 70663
            },
            {
                id: 1003,
                RequisitionTitle: 'QA Engineer',
                RequisitionType: 'New',
                ProjectName: 'SmartDost',
                PrimarySkills: 'Agile, SDLS',
                RequisitionDate: '10-Nov-2024',
                Status: 'Pending',
                Action: 70663
            },
            {
                id: 1004,
                RequisitionTitle: 'ReactJS , Angular',
                RequisitionType: 'New',
                ProjectName: 'HRMS',
                PrimarySkills: 'CSS3, HTML5',
                RequisitionDate: '10-Nov-2024',
                Status: 'Closed',
                Action: 70663
            },
            {
                id: 1005,
                RequisitionTitle: 'QA Engineer',
                RequisitionType: 'New',
                ProjectName: 'SmartDost',
                PrimarySkills: 'Agile, SDLS',
                RequisitionDate: '10-Nov-2024',
                Status: 'Pending',
                Action: 70663
            },
            {
                id: 1006,
                RequisitionTitle: 'ReactJS , Angular',
                RequisitionType: 'New',
                ProjectName: 'HRMS',
                PrimarySkills: 'CSS3, HTML5',
                RequisitionDate: '10-Nov-2024',
                Status: 'Closed',
                Action: 70663
            }
        ]
    },
    getCustomersMedium() {
        return Promise.resolve(this.getData().slice(0, 50));
    }
}